# @gslider/mcp-server

[![npm version](https://img.shields.io/npm/v/@gslider/mcp-server.svg?style=flat-square&color=blue)](https://www.npmjs.com/package/@gslider/mcp-server)
[![License: GPL-2.0](https://img.shields.io/badge/License-GPL--2.0-green.svg?style=flat-square)](https://www.gnu.org/licenses/old-licenses/gpl-2.0.en.html)
[![Node.js Version](https://img.shields.io/node/v/@gslider/mcp-server.svg?style=flat-square)](https://nodejs.org)
[![MCP Compliant](https://img.shields.io/badge/MCP-1.6.1-purple.svg?style=flat-square)](https://modelcontextprotocol.io)
[![WordPress](https://img.shields.io/badge/WordPress-6.0+-blue.svg?style=flat-square&logo=wordpress)](https://wordpress.org/plugins/gslider-blocks/)

> Official Model Context Protocol (MCP) server for **GSlider Blocks** — lets AI assistants (Claude, OpenAI, Cursor, Antigravity, Copilot, Windsurf, etc.) list the GSlider blocks, read each block's attribute schema and defaults, and load starter templates, locally with **$0 cloud cost**. `gslider_generate_block` can write base, testimonial, image-slider, logo-carousel, flexi-content, post-carousel, news-ticker, product-carousel, and before-after markup. `gslider_get_block_schema` also describes the `flexi-content-item` child block.

---

## ⚡ Overview

The GSlider MCP Server communicates via standard input/output (`stdio`) transport according to the [Anthropic Model Context Protocol specification](https://modelcontextprotocol.io/).

By running locally on the developer's computer:
- **Zero Cloud Cost**: No external servers, hosted proxies, or subscription APIs required.
- **Privacy & Security**: All schemas and generated block content stay local to the project.
- **Full Automation**: Direct tool-calling integration for coding assistants.
- **Admin Dashboard Decoupled**: Exclusively a local workstation tool. Zero footprint or clutter in the merchant-facing WordPress Admin Dashboard (which remains focused on Overview, Blocks, Settings, and Tools).
- **Production Clean**: Completely excluded from distributable WordPress release `.zip` archives.

> For comprehensive walkthroughs and prompting guides, see our **[Developer Handbook: MCP Server & AI Workflows Guide](../../docs/how-to-guides/mcp-server-ai-workflows.md)**.

---

## 🚀 Quick Start (Zero-Installation via npx)

The fastest way to use the GSlider MCP server in your AI coding environment without cloning or building:

### 1. Claude Desktop (`claude_desktop_config.json`)
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "gslider": {
      "command": "npx",
      "args": ["-y", "@gslider/mcp-server"]
    }
  }
}
```

### 2. Cursor IDE (`.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "gslider": {
      "command": "npx",
      "args": ["-y", "@gslider/mcp-server"]
    }
  }
}
```

### 3. Google Antigravity IDE (`.antigravity/mcp.json`)
```json
{
  "mcpServers": {
    "gslider": {
      "command": "npx",
      "args": ["-y", "@gslider/mcp-server"]
    }
  }
}
```

### 4. VS Code (Cline / Roo Code)
In `cline_mcp_settings.json`:
```json
{
  "mcpServers": {
    "gslider": {
      "command": "npx",
      "args": ["-y", "@gslider/mcp-server"]
    }
  }
}
```

---

## 💻 Local Development Setup (For Contributors)

If you are modifying the MCP server source code or contributing to GSlider Blocks:

### Step 1: Clone Repository & Install Dependencies

```bash
git clone https://github.com/noruzzamans/gslider-blocks.git
cd gslider-blocks
npm install
cd packages/mcp-server && npm install && cd ../..
```

### Step 2: Build the MCP Server Locally

From the repository root:
```bash
npm run mcp:build
```
*(Compiles TypeScript source into `packages/mcp-server/dist/index.js` and packages JSON schemas)*.

To verify zero schema drift:
```bash
npm run mcp:test
```

### Step 3: Configure Local Binary in your IDE

Point `args` directly to your local compiled file:
```json
{
  "mcpServers": {
    "gslider": {
      "command": "node",
      "args": [
        "/absolute/path/to/gslider-blocks/packages/mcp-server/dist/index.js"
      ]
    }
  }
}
```

#### 2. OpenAI Models & ChatGPT (GPT-4o, o1, o3-mini)
Connect via Node.js OpenAI SDK / Function Calling:
```javascript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import OpenAI from "openai";

const transport = new StdioClientTransport({
  command: "node",
  args: ["/absolute/path/to/gslider-blocks/packages/mcp-server/dist/index.js"]
});
const mcp = new Client({ name: "openai-gslider", version: "1.0.0" }, { capabilities: {} });
await mcp.connect(transport);

const { tools } = await mcp.listTools();
const openai = new OpenAI();
const completion = await openai.chat.completions.create({
  model: "gpt-4o",
  messages: [{ role: "user", content: "List all GSlider block tools" }],
  tools: tools.map(t => ({
    type: "function",
    function: { name: t.name, description: t.description, parameters: t.inputSchema }
  }))
});
```

#### 3. Cursor (`.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "gslider": {
      "command": "node",
      "args": [
        "/absolute/path/to/gslider-blocks/packages/mcp-server/dist/index.js"
      ]
    }
  }
}
```

#### 4. Antigravity IDE (Google DeepMind Agentic Workflow)
Configure in `.antigravity/mcp.json`:
```json
{
  "mcpServers": {
    "gslider": {
      "command": "node",
      "args": [
        "/absolute/path/to/gslider-blocks/packages/mcp-server/dist/index.js"
      ]
    }
  }
}
```

#### 5. GitHub Copilot & VS Code (Cline / Roo Code)
In `cline_mcp_settings.json`:
```json
{
  "mcpServers": {
    "gslider": {
      "command": "node",
      "args": [
        "/absolute/path/to/gslider-blocks/packages/mcp-server/dist/index.js"
      ]
    }
  }
}
```

#### 6. Windsurf IDE (`~/.codeium/windsurf/mcp_config.json`)
```json
{
  "mcpServers": {
    "gslider": {
      "command": "node",
      "args": [
        "/absolute/path/to/gslider-blocks/packages/mcp-server/dist/index.js"
      ]
    }
  }
}
```

---

## 🛠️ Available Tools

All tools follow a uniform `gslider_<verb>_<noun>` namespace pattern for clean separation and zero collisions in multi-server environments:

| Tool | Description | Status |
| :--- | :--- | :--- |
| `gslider_ping` | Health-check tool verifying server connection. Returns the MCP server's own version (`1.0.0`), not the plugin version. | ✅ Available |
| `gslider_list_blocks` | Lists all registered slider blocks and supported features. | ✅ Available |
| `gslider_get_block_schema` | Returns JSON schema, attribute defaults, and slide structure for a block. | ✅ Available |
| `gslider_generate_block` | Generates paste-ready block markup for base, testimonial, image-slider, logo-carousel, flexi-content, post-carousel, news-ticker, product-carousel, and before-after, using each block's own save and styling. | ✅ Available |
| `gslider_validate_block` | Checks markup or attributes: unknown keys, types, effects, blockId, and validateBlock. | ✅ Available |

> [!NOTE]
> For backwards compatibility, legacy aliases (`list_gslider_blocks`, `get_block_schema`) remain supported as fallback handlers.

`gslider_generate_block` takes `blockSlug`, at least one slide, an optional `layout` (columns, gap, speed, autoplay, effect, navigation, pagination), and optional raw `attributes` that win over `layout` (the slide array itself is not one of them — pass `slides`). It returns the block comment, the generated `blockId`, and the stored attributes. Default attributes are left out of the comment. Custom arrows are turned on with `navigationArrowsIconSwitcher: true` and picked with `navigationArrowsIconLeft` and `navigationArrowsIconRight`; the quote icon with `showQuoteIcon: true` and `quoteIcon`. Icons are names of the editor's icon library, such as `chevron-left`; an unknown name is rejected.

`gslider_validate_block` takes either `markup` or `blockSlug` plus `attributes`. `blockStyle` that the editor would rewrite is reported as a warning.

Both tools refuse values that could harm the page the block is pasted into: URLs with a scheme other than `http`, `https`, `mailto` or `tel`, scripts and event handlers in text, colours that are not CSS colours, and CSS that reaches outside the block.

The dynamic `post-carousel`, `news-ticker` and `product-carousel` take no slides; they render posts or products from their query attributes. A News Ticker's `layout` takes only `effect`, `speed`, `autoplay`, `autoplayDelay`, `pauseOnHover` and `navigation` (one boolean); other layout fields are rejected.

`product-carousel` also takes:
- **`preset`:** one of its card presets (`studio`, `runway`, `lookbook`, `big-sale`, `spec`, `market`, `noir`, `candy`, `launch`, `stage`, `mosaic`, `journal`, `ticker`). It is applied as the editor's preset picker applies it, with the preset's spacing written as the `*CssStyle` values the styles read.
- **`source`:** the product source (`latest`, `featured`, `on_sale`, `best_selling`, `top_rated`, `related`, `upsells`, `cross_sells`, `category`, `tag`, `picked`).

`before-after` takes one object per comparison in `slides`, and also:
- **`preset`:** the name of one of its presets, such as `slider`. Without it, no preset is applied.
- **`presetLayout`:** a layout of that preset, such as `classic`. Without it, the first layout counts. It needs a `preset`.

A preset is applied as the editor applies it. Raw `attributes` win over the preset, its layout and the source.

Errors are rejected with a message that names what was wrong:
- an unknown preset (the message lists the presets);
- an unknown layout (the message lists the layouts of that preset), or `presetLayout` without a `preset`;
- an unknown source;
- `preset`, `presetLayout` or `source` given for another block;
- an unknown attribute key, which is named.

The comparisons of `before-after`: `beforeUrl` and `afterUrl` are required, `beforeAlt`, `afterAlt`, `beforeId` and `afterId` are optional. It takes no `layout`. The page shows all of them: one below the other, or as a grid or a carousel with the attribute `collectionLayout`, which some presets set.

`gslider_generate_block` also accepts `flexi-content`. Each slide is a `blocks` array of `paragraph`, `heading`, `image`, or `button`. Those become `gslider-blocks/flexi-content-item` child blocks. A lone `flexi-content-item` is rejected.

`gslider_get_block_schema` accepts `flexi-content-item`. That block has no slide array. The flexi-content schema still describes its slides as child blocks.

---

## 📚 Available Resources (Design Templates)

AI assistants can inspect and load pre-built slider design presets via MCP URI resources:

| Resource URI | Description | Target Block |
| :--- | :--- | :--- |
| `gslider://templates/hero-slider` | Full-width high-impact hero slider with smooth slide transitions. | `image-slider` |
| `gslider://templates/product-carousel` | Responsive 3-column e-commerce card carousel. | `image-slider` |
| `gslider://templates/testimonial-cards` | 2-column client review cards with 5-star ratings. | `testimonial` |
| `gslider://templates/brand-logos` | Partner logo carousel with autoplay off. | `logo-carousel` |
| `gslider://templates/content-hero` | Content slider with titles, buttons, fade transition, and autoplay. | `base` |

Reading a template returns the attribute object for `gslider-blocks/<target block>`. Every key is a real block attribute, and attributes not listed keep their defaults. Testimonial and content slides include every default slide field.

Image and logo templates use external image URLs and assign each slide a unique negative `id` as a local editor key, not a WordPress media-library attachment ID. The URL is the source of truth.

Two attributes are left empty and must be set before the block renders correctly:

| Attribute | Value |
| :--- | :--- |
| `blockId` | A unique class name: the block prefix plus 8 characters. The prefix is `gslider-image-slider`, `gslider-logo-carousel`, or `gslider` (testimonial and base). Example: `gslider-image-slider-1a2b3c4d`. |
| `blockStyle` | The block's generated CSS. The block editor writes it from the block's `styling.js` when the block is opened and saved. |

There is no Flexi Content template yet. Its slides are child `gslider-blocks/flexi-content-item` blocks, not attribute data.

---

## 🛡️ License

GPL-2.0-or-later. Excluded from WordPress.org production release packages.
