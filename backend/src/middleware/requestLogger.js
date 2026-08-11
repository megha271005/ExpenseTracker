import morgan from 'morgan'
import { environment } from '../config/environment.js'

export const requestLogger =
  environment.nodeEnv === 'development' ? morgan('dev') : morgan('tiny')