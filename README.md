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
- Ionic 9
- Angular Standalone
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

## Architecture

The application follows a layered architecture:

- **Domain Layer:** Core business entities, value objects, and business rules.
- **Application Layer:** Repository abstractions and use cases.
- **Infrastructure Layer:** In-memory repository implementations and seed data.
- **Presentation Layer:** Ionic 9 and Angular standalone user interface.

## Milestone 2 — Features

### F1 — Menu Screen

- Displays menu items, categories, codes, and prices.
- Loads menu data through the `GetMenuItems` use case.

### F2 — Kitchen Stock Screen

- Displays kitchen ingredients and stock quantities.
- Shows available stock and low-stock information.
- Loads stock data through the `GetKitchenStocks` use case.

## Repository Implementations

- `InMemoryMenuRepository`
- `InMemoryKitchenStockRepository`

Both implement repository interfaces defined in the Application Layer.

## Running the Application

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npm start
```

## Build and Tests

Run tests:

```bash
npm test
```

Build the application:

```bash
npm run build
```

## Milestone 2 Summary

Milestone 2 introduces the Application and Infrastructure Layers, two repository implementations, and the F1 Menu and F2 Kitchen Stock screens.