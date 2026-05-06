import React, { useEffect, useState } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import NotificationList from "../components/NotificationList";


export default function PriorityPage() {
  const [items, setItems] = useState([]);
  const [n, setN] = useState(10);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [viewed, setViewed] = useState(new Set());

  useEffect(() => {
    const raw = localStorage.getItem("viewed_notifications");
    if (raw) setViewed(new Set(JSON.parse(raw)));
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams({
      top_n: String(n),
      notification_type: filter,
    });
    fetch(`/api/notifications?${q.toString()}`)
      .then((r) => r.json())
      .then((d) => setItems(d.notifications || []))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, [n, filter]);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5">Priority Inbox</Typography>
        <Box sx={{ display: "flex", gap: 2, mt: 2, mb: 2 }}>
          <FormControl size="small">
            <InputLabel id="n-label">Top N</InputLabel>
            <Select
              labelId="n-label"
              value={n}
              label="Top N"
              onChange={(e) => setN(e.target.value)}
            >
              <MenuItem value={5}>5</MenuItem>
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={15}>15</MenuItem>
              <MenuItem value={20}>20</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small">
            <InputLabel id="filter-label">Type</InputLabel>
            <Select
              labelId="filter-label"
              value={filter}
              label="Type"
              onChange={(e) => setFilter(e.target.value)}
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
