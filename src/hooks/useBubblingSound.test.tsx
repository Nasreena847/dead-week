import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useBubblingSound } from './useBubblingSound'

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
      const src = {
        buffer: null,
        loop: false,
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      }
      sources.push(src)
      return src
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

describe('useBubblingSound', () => {
  it('starts off, turns on, then off and releases audio', async () => {
    const { FakeCtx, sources, close } = makeFakeContext()
    vi.stubGlobal('AudioContext', FakeCtx)
    const onError = vi.fn()
    const { result } = renderHook(() => useBubblingSound({ onError }))
    expect(result.current.enabled).toBe(false)

    act(() => result.current.toggle())
    await flush()
    expect(result.current.enabled).toBe(true)
    expect(sources.length).toBeGreaterThan(0)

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
    const { result } = renderHook(() => useBubblingSound({ onError }))
    act(() => result.current.toggle())
    expect(result.current.enabled).toBe(false)
    expect(onError).toHaveBeenCalledWith('Sound is unavailable')
  })

  it('stays off and calls onError when the constructor throws', () => {
    vi.stubGlobal('AudioContext', function () {
      throw new Error('boom')
    })
    const onError = vi.fn()
    const { result } = renderHook(() => useBubblingSound({ onError }))
    act(() => result.current.toggle())
    expect(result.current.enabled).toBe(false)
    expect(onError).toHaveBeenCalledWith('Sound is unavailable')
  })

  it('stays off, closes the context and calls onError when resume() rejects', async () => {
    const { FakeCtx, close } = makeFakeContext(() => Promise.reject(new Error('blocked')))
    vi.stubGlobal('AudioContext', FakeCtx)
    const onError = vi.fn()
    const { result } = renderHook(() => useBubblingSound({ onError }))
    act(() => result.current.toggle())
    await flush()
    expect(result.current.enabled).toBe(false)
    expect(onError).toHaveBeenCalledWith('Sound is unavailable')
    expect(close).toHaveBeenCalled()
  })

  it('closes the context on unmount', async () => {
    const { FakeCtx, sources, close } = makeFakeContext()
    vi.stubGlobal('AudioContext', FakeCtx)
    const { result, unmount } = renderHook(() => useBubblingSound())
    act(() => result.current.toggle())
    await flush()
    unmount()
    sources.forEach((s) => expect(s.stop).toHaveBeenCalled())
    expect(close).toHaveBeenCalledTimes(1)
  })
})
