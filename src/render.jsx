import { StaticRouter } from 'react-router-dom'
import { renderToString } from 'react-dom/server'
import App from './App'
export function render(path) {
  return renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  )
}
