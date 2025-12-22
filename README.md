# shadcn/ui monorepo template

This template is for creating a monorepo with shadcn/ui.

## Usage

```bash
pnpm dlx shadcn@latest init
```

## Adding components

To add components to your app, run the following command at the root of your `web` app:

```bash
pnpm dlx shadcn@latest add button
```

This will place the UI components in the `apps/web/components/ui` directory.

## Tailwind

Your Tailwind configuration and `globals.css` are located in `apps/web`. The setup uses Tailwind v4.

## Using components

To use the components in your app, import them using the `@/` alias.

```tsx
import { Button } from "@/components/ui/button"
```
# next-nest-starter
