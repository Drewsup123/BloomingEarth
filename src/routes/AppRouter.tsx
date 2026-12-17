import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { HomePage } from '../pages/HomePage'

/**
 * Route table is ready for future pages (e.g. gated `/products`)
 * without restructuring the app shell.
 */
export function AppRouter() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        {/* Future: <Route path="/products" element={<ProductsPage />} /> */}
      </Routes>
    </BrowserRouter>
  )
}
