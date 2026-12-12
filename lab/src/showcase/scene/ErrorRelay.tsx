import { Component } from 'react'
import type { ReactNode } from 'react'

interface Props {
  onError: (error: unknown) => void
  children: ReactNode
}

export class ErrorRelay extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    this.props.onError(error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
