import * as React from "react";
import Head from "next/head";
import { ThemeProvider, CssBaseline, createTheme } from "@mui/material";

const theme = createTheme();

export default function App({ Component, pageProps }) {
  return (
    <React.Fragment>
      <Head>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
      </Head>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Component {...pageProps} />
      </ThemeProvider>
    </React.Fragment>
  );
}
