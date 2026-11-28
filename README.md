Scenario: S3 — Food Ordering

# Lezzet Durağı

A food ordering system developed with TypeScript using object-oriented programming principles.

## Project Overview

This project models the core domain of a food ordering application. It includes menu items, beverage sizes, combo menus, ingredient quantities, kitchen stock, orders, and campaign policies.

## Domain Structure

- **Value Objects:** Money and Quantity
- **Menu:** MenuItem, Dish, Beverage, ComboMenu, Recipe
- **Campaign Policies:** NoCampaign, MemberCampaign, PercentOffAboveThreshold
- **Stock:** Ingredient and KitchenStock
- **Order:** Order and OrderLine

## Technologies

- TypeScript
- Vitest
- Node.js
- Mermaid (UML Class Diagram)

## Tests

Install dependencies and run the tests:

```bash
npm install
npm test
```

Run the TypeScript type check:

```bash
npx tsc --noEmit
```

## UML Class Diagram

The UML class diagram for Milestone 1 is shown below.

![S3 Food Ordering System - UML Class Diagram](docs/uml/class-diagram-v1.svg)

The Mermaid source files are available at:

- `docs/uml/class-diagram-v1.mmd`
- `docs/uml/class-diagram-v1.md`

## Milestone 1

This repository contains the domain layer, value objects, core class hierarchy, campaign policy implementations, and domain tests for Milestone 1.