import {
  Card,
  CardHeader,
  CardContent,
  Typography,
  Stack,
  Divider,
} from "@mui/material";

export default function CountryCard({ country }) {
  return (
    <Card variant="outlined" sx={{ height: "100%" }}>
      <CardHeader
        title={
          <Typography variant="h6" fontWeight={700}>
            {country.name}
          </Typography>
        }
        subheader={country.region || "—"}
      />
      <Divider />
      <CardContent>
        <Stack spacing={0.5}>
          <Typography variant="body2">
            <strong>Capital:</strong> {country.capital || "—"}
          </Typography>
          <Typography variant="body2">
            <strong>População local:</strong>{" "}
            {country.population != null
              ? country.population.toLocaleString()
              : "—"}
          </Typography>
          <Typography variant="body2">
            <strong>Código País:</strong> {country.code}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}