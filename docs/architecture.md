# Clean Architecture Diagram

```mermaid
graph TD
    subgraph "Feature"
        subgraph "Presentation Layer"
            A[Widgets] --> B[BLoC/Cubit];
            B --> C[Use Cases];
        end

        subgraph "Domain Layer"
            C --> D[Repositories];
            E[Entities] --> C;
        end

        subgraph "Data Layer"
            D --> F[Data Sources];
            G[Models] --> F;
            F --> H[API/DB];
        end
    end

    subgraph "Core"
        I[Core Components]
    end

    A --> I;
    B --> I;
    C --> I;
    D --> I;
    F --> I;

    style Presentation Layer fill:#cde4ff,stroke:#6a8ebf,stroke-width:2px
    style Domain Layer fill:#d5e8d4,stroke:#82b366,stroke-width:2px
    style Data Layer fill:#f8cecc,stroke:#b85450,stroke-width:2px
    style Core fill:#e6e6e6,stroke:#969696,stroke-width:2px
```