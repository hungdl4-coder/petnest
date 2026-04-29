import { useState, useEffect } from 'react'
import productsData from '../data/products.json'

export function useProducts() {
  const [products, setProducts] = useState(() => {
    const stored = localStorage.getItem('petnest-products')
    return stored ? JSON.parse(stored) : productsData
  })

  useEffect(() => {
    function sync() {
      const stored = localStorage.getItem('petnest-products')
      setProducts(stored ? JSON.parse(stored) : productsData)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function saveProducts(updated) {
    localStorage.setItem('petnest-products', JSON.stringify(updated))
    setProducts(updated)
  }

  return { products, saveProducts }
}
