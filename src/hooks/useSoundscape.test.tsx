import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useSoundscape } from './useSoundscape'

const MESSAGE = 'Soundscape is unavailable'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** Flush pending promise callbacks inside act. */
async function flush() {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
}

function makeFakeContext(resume: () => Promise<void> = () => Promise.resolve()) {
  const sources: Array<{ stop: ReturnType<typeof vi.fn> }> = []
  const close = vi.fn(() => Promise.resolve())
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() })
  const makeSource = (extra: object = {}) => {
    const src = {
      buffer: null,
      loop: false,
      type: '',
      frequency: param(),
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      ...extra,
    }
    sources.push(src)
    return src
  }
  class FakeCtx {
    currentTime = 0
    sampleRate = 100
    destination = {}
    close = close
    resume = resume
    createBuffer(_c: number, size: number) {
      const data = new Float32Array(size)
      return { getChannelData: () => data }
    }
    createBufferSource() {
      return makeSource()
    }
    createOscillator() {
      return makeSource()
    }
    createBiquadFilter() {
      return { type: '', frequency: param(), connect: vi.fn() }
    }
    createGain() {
      return { gain: param(), connect: vi.fn() }
    }
  }
  return { FakeCtx, sources, close }
}

describe('useSoundscape', () => {
  it('starts off, turns on, then off and releases audio', async () => {
    const { FakeCtx, sources, close } = makeFakeContext()
    vi.stubGlobal('AudioContext', FakeCtx)
    const onError = vi.fn()
    const { result } = renderHook(() => useSoundscape({ onError }))
    expect(result.current.enabled).toBe(false)

    act(() => result.current.toggle())
    await flush()
    expect(result.current.enabled).toBe(true)
    expect(sources.length).toBe(3)

    act(() => result.current.toggle())
    expect(result.current.enabled).toBe(false)
    sources.forEach((s) => expect(s.stop).toHaveBeenCalled())
    expect(close).toHaveBeenCalledTimes(1)
    expect(onError).not.toHaveBeenCalled()
  })

  it('stays off and calls onError when AudioContext is unavailable', () => {
    vi.stubGlobal('AudioContext', undefined)
    vi.stubGlobal('webkitAudioContext', undefined)
    const onError = vi.fn()
    const { result } = renderHook(() => useSoundscape({ onError }))
    act(() => result.current.toggle())
    expect(result.current.enabled).toBe(false)
    expect(onError).toHaveBeenCalledWith(MESSAGE)
  })

  it('stays off and calls onError when the constructor throws', () => {
    vi.stubGlobal('AudioContext', function () {
      throw new Error('boom')
    })
    const onError = vi.fn()
    const { result } = renderHook(() => useSoundscape({ onError }))
    act(() => result.current.toggle())
    expect(result.current.enabled).toBe(false)
    expect(onError).toHaveBeenCalledWith(MESSAGE)
  })

  it('stays off, releases audio and calls onError when resume() rejects', async () => {
    const { FakeCtx, sources, close } = makeFakeContext(() => Promise.reject(new Error('blocked')))
    vi.stubGlobal('AudioContext', FakeCtx)
    const onError = vi.fn()
    const { result } = renderHook(() => useSoundscape({ onError }))
    act(() => result.current.toggle())
    await flush()
    expect(result.current.enabled).toBe(false)
    expect(onError).toHaveBeenCalledWith(MESSAGE)
    sources.forEach((s) => expect(s.stop).toHaveBeenCalled())
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('releases audio on unmount', async () => {
    const { FakeCtx, sources, close } = makeFakeContext()
    vi.stubGlobal('AudioContext', FakeCtx)
    const { result, unmount } = renderHook(() => useSoundscape())
    act(() => result.current.toggle())
    await flush()
    unmount()
    sources.forEach((s) => expect(s.stop).toHaveBeenCalled())
    expect(close).toHaveBeenCalledTimes(1)
  })
})
