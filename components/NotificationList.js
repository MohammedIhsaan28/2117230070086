import React from "react";
import { List, ListItem, ListItemText, Chip, Box } from "@mui/material";

export default function NotificationList({ items, onMarkRead, viewedSet }) {
  return (
    <List>
      {items.map((n) => (
        <ListItem key={n.IDI} divider alignItems="flex-start">
          <ListItemText
            primary={
              <Box display="flex" alignItems="center" gap={1}>
                <span style={{ fontWeight: viewedSet.has(n.IDI) ? 400 : 700 }}>
                  {n.Type}
                </span>
                <Chip label={n.Type} size="small" />
                <span
                  style={{ marginLeft: "8px", color: "#666", fontSize: 12 }}
                >
                  {new Date(n.Timestamp).toLocaleString()}
                </span>
              </Box>
            }
            secondary={n.Message}
          />
        </ListItem>
      ))}
    </List>
  );
}
