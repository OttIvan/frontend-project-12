import StoreContext from './storeContext.js'

const StoreProvider = ({ stores, children }) => (
  <StoreContext.Provider value={stores}>
    {children}
  </StoreContext.Provider>
)

export { StoreProvider }
