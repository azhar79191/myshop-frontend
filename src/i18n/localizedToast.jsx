import { toast as baseToast } from 'react-toastify'
import { T } from './Language'
export const toast = Object.assign(
  (content, options) => baseToast(<T>{content}</T>, options),
  baseToast,
)
for (const method of ['success', 'error', 'info', 'warn', 'warning'])
  toast[method] = (content, options) => baseToast[method](<T>{content}</T>, options)
