# VPN Configuration Generator

A modern, fast, and secure web application that generates robust VPN configurations (Xray JSON, URIs, and QR Codes) for HTTP and SOCKS5 proxies. Built with Next.js, React, and Tailwind CSS.

## Overview

This tool simplifies the process of securely routing internet traffic through raw HTTP or SOCKS5 proxies by generating fully compatible configurations for popular VPN clients like **V2Box**, **Streisand**, and **v2rayNG**. 

Instead of manually configuring routing rules and DNS settings, users can input their proxy credentials (IP, Port, Username, Password) to instantly receive an optimized Xray configuration file.

## Features

- **Local Execution:** 100% of the data processing happens locally in the browser. No proxy credentials are sent to any external server.
- **Xray JSON Generation:** Generates optimized Xray configurations that prevent UDP-timeout issues and configure custom DNS resolution.
- **URI & QR Code Support:** Easily share connections across devices using base64-encoded standard proxy URIs or auto-generated QR codes.
- **Dynamic UI:** A responsive, animated, glassmorphism-styled interface built with Tailwind CSS.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + Custom CSS Variables
- **Components:** React (Hooks, State Management)
- **Utilities:** `qrcode.react` for rendering client-side SVGs

## Getting Started

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd Streisand-config-generator
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Run the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Usage

1. Select your Proxy Type (HTTP or SOCKS5).
2. Enter the host IP, Port, and your authentication credentials.
3. Click "Generate Configuration".
4. Use the recommended JSON config file method (best for clients like V2Box) or scan the QR code.

## Why this project?

This project was specifically created to solve a unique challenge: securely deploying and using standard **HTTP protocol proxies** as a full system-wide VPN on mobile devices. 

While many clients exist, **Streisand** proved to be the superior choice among all VPN configurators and proxy clients due to its excellent, native support for wrapping the HTTP protocol within robust routing rules. This generator bridges the gap by automatically packaging your raw HTTP (or SOCKS5) credentials into an optimized Xray JSON configuration that Streisand can seamlessly import and run as a full-tunnel VPN, complete with proper inbound/outbound rules, DNS leak protection, and UDP handling.

## License

This project is open-source and available for personal or educational use.
