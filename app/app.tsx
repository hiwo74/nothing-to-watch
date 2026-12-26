import { Navbar, ThemeProvider } from './cmps/layout'
import PrimaryViews from './cmps/views'
import { Cover } from './cmps/views/cover'
import { Voroforce } from './voroforce'

const App = () => (
  <ThemeProvider>
    <Navbar />
    <PrimaryViews />
    <Voroforce />
    <Cover />
  </ThemeProvider>
)

export default App
