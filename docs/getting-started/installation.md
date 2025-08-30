# Installation Guide

## Prerequisites

Before installing the Agentic Interface Standard, ensure you have the following:

- **Node.js**: Version 14.0.0 or higher
- **npm**: Version 6.0.0 or higher (comes with Node.js)
- **Git**: For cloning the repository

You can check your versions with:
```bash
node --version
npm --version
git --version
```

## Installing from NPM

The easiest way to get started is to install the package from NPM:

```bash
npm install agentic-interface-standard
```

## Installing from Source

If you want to contribute or need the latest development version:

1. **Clone the repository**
   ```bash
   git clone https://github.com/username/agentic-interface-standard.git
   cd agentic-interface-standard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the project** (optional, for development)
   ```bash
   npm run build
   ```

## Verifying Installation

After installation, you can verify everything is working:

```bash
# Check if the package is installed
npm list agentic-interface-standard

# Run the included tests
npm test
```

## Next Steps

Once installed, you can:
- [Start the development server](quick-start.md)
- [Create your first schema](first-schema.md)
- [Explore the examples](../examples/basic-form.md)
