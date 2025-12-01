import { useState } from "react";
import {
  Stack,
  TextField,
  MenuItem,
  Button,
  Alert,
  Typography,
} from "@mui/material";
import { useCountries } from "./hooks/useCountries";
import { useAuth } from "../contexts/AuthContext.jsx"; 

const REGIONS = ["Africa", "Americas", "Asia", "Europe", "Oceania", "Antarctic"];

export default function AddCountryForm() {
  const { search } = useCountries();
  const { user } = useAuth(); 

  const [form, setForm] = useState({
    name: "",
    code: "",
    capital: "",
    region: "",
    population: "",
  });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    setSuccess(null);

    try {
      if (!user || !user.token) {
        setError("Você precisa estar logado para cadastrar país.");
        setStatus("idle");
        return;
      }

      const payload = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        capital: form.capital.trim(),
        region: form.region || null,
        population: Number(form.population) || 0,
      };

      const response = await fetch("/countries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`, 
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao cadastrar país.");
      }

      setSuccess("País cadastrado com sucesso!");

      setForm({
        name: "",
        code: "",
        capital: "",
        region: "",
        population: "",
      });

      await search({});
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus("idle");
    }
  }

  return (
    <>
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        Cadastrar novo país
      </Typography>

      <Stack
        component="form"
        onSubmit={handleSubmit}
        spacing={2}
        direction={{ xs: "column", sm: "row" }}
        alignItems="flex-start"
      >
        <TextField
          label="Nome"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          fullWidth
        />

        <TextField
          label="Código (ex: BR)"
          name="code"
          value={form.code}
          onChange={handleChange}
          inputProps={{ maxLength: 3 }}
          required
          sx={{ width: { xs: "100%", sm: 160 } }}
        />

        <TextField
          label="Capital"
          name="capital"
          value={form.capital}
          onChange={handleChange}
          fullWidth
        />

        <TextField
          label="Região"
          name="region"
          select
          value={form.region}
          onChange={handleChange}
          sx={{ width: { xs: "100%", sm: 200 } }}
        >
          <MenuItem value="">—</MenuItem>
          {REGIONS.map((r) => (
            <MenuItem key={r} value={r}>
              {r}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="População"
          name="population"
          type="number"
          value={form.population}
          onChange={handleChange}
          sx={{ width: { xs: "100%", sm: 200 } }}
        />

        <Button
          type="submit"
          variant="outlined"
          disabled={status === "loading"}
        >
          {status === "loading" ? "Salvando..." : "Cadastrar"}
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {success}
        </Alert>
      )}
    </>
  );
}