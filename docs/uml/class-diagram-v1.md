
# S3 — Food Ordering System

## Domain Class Diagram (M1)

```mermaid
classDiagram
direction TB

class Money {
  -readonly number minorUnits
  -Money(minorUnits: number)
  +create(amount: number)$ Money
  +getAmount() number
  +add(other: Money) Money
  +subtract(other: Money) Money
  +multiply(factor: number) Money
  +isLessThan(other: Money) boolean
}

class Quantity {
  -readonly number amount
  -readonly Unit unit
  -Quantity(amount: number, unit: Unit)
  +create(amount: number, unit: Unit)$ Quantity
  +getAmount() number
  +getUnit() Unit
  +add(other: Quantity) Quantity
  +subtract(other: Quantity) Quantity
}

class Unit {
  <<type alias>>
  "g"
  "ml"
  "pcs"
}

class MenuItem {
  <<abstract>>
  +readonly string code
  +readonly string name
  +readonly string category
  +price() Money*
  +ingredientsNeeded() Map~string, Quantity~*
}

class Dish {
  -readonly Money dishPrice
  -readonly Recipe recipe
  +price() Money
  +ingredientsNeeded() Map~string, Quantity~
}

class Beverage {
  -readonly Money basePrice
  -readonly Recipe recipe
  -readonly BeverageSize size
  -getMultiplier() number
  -roundHalfUp(value: number) number
  +price() Money
  +ingredientsNeeded() Map~string, Quantity~
}

class BeverageSize {
  <<type alias>>
  "S"
  "M"
  "L"
}

class ComboMenu {
  -readonly MenuItem[] items
  +price() Money
  +ingredientsNeeded() Map~string, Quantity~
}

class Recipe {
  -readonly Map~string, Quantity~ ingredients
  +getIngredients() Map~string, Quantity~
  +ingredientsNeeded() Map~string, Quantity~
}

class CampaignPolicy {
  <<interface>>
  +calculateDiscount(lineSubtotals: readonly Money[], isMember: boolean) Money
}

class NoCampaign {
  +calculateDiscount(lineSubtotals: readonly Money[], isMember: boolean) Money
}

class MemberCampaign {
  -readonly number percentage = 5
  +MemberCampaign(percentage: number)
  +calculateDiscount(lineSubtotals: readonly Money[], isMember: boolean) Money
}

class PercentOffAboveThreshold {
  -readonly Money threshold = 400
  -readonly number percentage = 10
  +PercentOffAboveThreshold(threshold: Money, percentage: number)
  +calculateDiscount(lineSubtotals: readonly Money[], isMember: boolean) Money
}

MenuItem <|-- Dish
MenuItem <|-- Beverage
MenuItem <|-- ComboMenu

CampaignPolicy <|.. NoCampaign
CampaignPolicy <|.. MemberCampaign
CampaignPolicy <|.. PercentOffAboveThreshold

Dish --> Recipe : uses
Beverage --> Recipe : uses
ComboMenu "1" --> "2..*" MenuItem : contains

Recipe --> Quantity : stores
Dish ..> Money : uses
Beverage ..> Money : uses
ComboMenu ..> Money : uses

CampaignPolicy ..> Money : uses
Quantity ..> Unit : uses
Beverage ..> BeverageSize : uses
```
