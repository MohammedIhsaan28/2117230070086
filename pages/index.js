import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Paper,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  CircularProgress,
} from "@mui/material";
import NotificationList from "../components/NotificationList";

export default function AllNotifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(20);
  const [type, setType] = useState("");
  const [viewed, setViewed] = useState(new Set());

  useEffect(() => {
    const raw = localStorage.getItem("viewed_notifications");
    if (raw) setViewed(new Set(JSON.parse(raw)));
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams({
      limit: String(limit),
      notification_type: type,
    });
    fetch(`/api/notifications?${q.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setItems(d.notifications || []);
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, [limit, type]);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5">All Notifications</Typography>
        <Box sx={{ display: "flex", gap: 2, mt: 2, mb: 2 }}>
          <FormControl variant="outlined" size="small">
            <InputLabel id="limit-label">Limit</InputLabel>
            <Select
              labelId="limit-label"
              value={limit}
              label="Limit"
              onChange={(e) => setLimit(e.target.value)}
            >
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={20}>20</MenuItem>
              <MenuItem value={50}>50</MenuItem>
            </Select>
          </FormControl>
          <FormControl variant="outlined" size="small">
            <InputLabel id="type-label">Type</InputLabel>
            <Select
              labelId="type-label"
              value={type}
              label="Type"
              onChange={(e) => setType(e.target.value)}
            >
              <MenuItem value={""}>All</MenuItem>
              <MenuItem value={"Placement"}>Placement</MenuItem>
              <MenuItem value={"Result"}>Result</MenuItem>
              <MenuItem value={"Event"}>Event</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {loading ? (
          <CircularProgress />
        ) : (
          <NotificationList items={items} viewedSet={viewed} />
        )}
      </Paper>
    </Container>
  );
}
