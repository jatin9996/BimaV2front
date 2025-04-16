import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import WalletConnect from "./components/WalletConnect";
import Mint from "./components/Mint";
//import Liquidity from "./components/Liquidity";
import { AppContainer, Header, MainContent } from "./styles/AppStyles";
import { GlobalStyle } from "./styles/GlobalStyles";
import styled from "styled-components";
import "./components/Mint.css";
import "./components/WalletConnect.css";
import "./components/Liquidity.css";
import { WalletProvider } from "./contexts/WalletContext";
import Bima_logo from "./assets/Bima_logo.svg";

const Nav = styled.nav`
  display: flex;
  justify-content: space-between;
  width: 100%;
`;

const NavLinks = styled.div`
  display: flex;
  gap: 20px;
`;

const NavLink = styled.a`
  color: white;
  text-decoration: none;
  font-size: 16px;
  padding: 8px 12px;
  border-radius: 12px;
  cursor: pointer;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  &.active {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const App = () => {
  return (
    <WalletProvider>
      <Router>
        <GlobalStyle />

        <AppContainer>
          <Header>
            <Nav>
              <NavLinks>
                <NavLink
                  as={Link}
                  to="/"
                  className={location.pathname === "/" ? "active" : ""}
                >
                  <img src={Bima_logo} alt="logo" width={100} height={40} />
                </NavLink>
              </NavLinks>
              <WalletConnect />
            </Nav>
          </Header>
          <MainContent>
            <Routes>
              <Route path="/" element={<Mint />} />
            </Routes>
          </MainContent>
        </AppContainer>
      </Router>
    </WalletProvider>
  );
};

export default App;
