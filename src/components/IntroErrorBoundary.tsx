import { Component, type ErrorInfo, type ReactNode } from 'react';

interface IntroErrorBoundaryProps {
  onError: () => void;
  children?: ReactNode;
}

interface IntroErrorBoundaryState {
  failed: boolean;
}

/** Catches Intro render errors and tells the app to show the Dashboard. Never touches storage. */
export class IntroErrorBoundary extends Component<IntroErrorBoundaryProps, IntroErrorBoundaryState> {
  state: IntroErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): IntroErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    this.props.onError();
  }

  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

export default IntroErrorBoundary;
