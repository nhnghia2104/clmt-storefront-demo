# Morrow Storefront Demo

A compact, responsive product page for a fictional home-goods shop. The featured Angle No. 02 lamp has finish selection, a persistent shopping bag, quantity controls, and a clearly marked demo checkout. No payment is processed and no customer details are collected.

## Preview

The live site is published with GitHub Pages after a successful push to the main branch.

## Product documentation

- [Morrow storefront Wiki](https://wiki.columbusmantech.dev/projects/ai-coding-agent-demo) describes the customer journey, screen controls, and business rules.
- [Shopping Bag Drawer](https://wiki.columbusmantech.dev/projects/45062d4c-211e-4ffb-a615-39c4fc934953/documents/3c71e6a8-8566-4035-bff3-e92ff4e170c2) covers the bag title, item count, quantity controls, and checkout handoff.

## Local development

Requires Node.js 22 or later. The site has no runtime dependencies. Open index.html with any static file server. Run npm run check for a JavaScript syntax check.

## CI/CD

The workflow in .github/workflows/storefront.yml checks the JavaScript and required static assets on pull requests and pushes. A passing push to main deploys the static site to GitHub Pages.

## Product image

The product photograph is served locally from assets/angle-lamp.jpg. It is used as a visual placeholder for the fictional product.
