import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import SearchForm from "./components/SearchForm";
import CountryList from "./components/CountryList";
import AddCountryForm from "./components/AddCountryForm.jsx";


import { useAuth } from "./contexts/AuthContext.jsx";
import { LoginForm } from "./components/LoginForm.jsx";

export default function App() {
  const { isAuthenticated, user, logout } = useAuth();

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #ccc",
          mb: 2,
          pb: 1,
        }}
      >
        <Typography variant="subtitle1">
          Logado como: <strong>{user?.email}</strong>
        </Typography>

        <button
          onClick={logout}
          style={{
            padding: "6px 12px",
            backgroundColor: "#d32f2f",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Sair
        </button>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h2" fontWeight={800} gutterBottom>
          Explore Países
        </Typography>

        <Box sx={{ mb: 2 }}>
          <SearchForm />
        </Box>

        <Box sx={{ mb: 4, mt: 2 }}>
          <AddCountryForm />
        </Box>

        <CountryList />
      </Container>
    </>
  );
}