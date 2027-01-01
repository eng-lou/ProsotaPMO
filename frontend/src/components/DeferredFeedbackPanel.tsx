import { lazyPanel } from './LazyPanel'

export const FeedbackPanel = lazyPanel(() => import('./FeedbackPanel').then(m => ({ default: m.FeedbackPanel })))
