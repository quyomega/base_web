# Energy CMS Admin

Khung source CMS quản trị xây dựng với React, TypeScript và Vite. Source được chia theo **modular monolith kết hợp feature-based architecture**: mỗi năng lực nghiệp vụ sở hữu model, use case, adapter hạ tầng và giao diện của mình.

## Chạy local

```sh
npm install
npm run dev
```

## Cấu trúc source

```text
src/
├── app/                  # Composition root, app shell, global styles
├── modules/              # Các module nghiệp vụ độc lập
│   └── content/           # Ví dụ module CMS
│       ├── domain/        # Model và repository contract
│       ├── application/   # Use case của module
│       ├── infrastructure/# Adapter: localStorage/API/database
│       ├── presentation/  # Trang và UI thuộc module
│       └── index.ts       # Public API cho module khác
└── shared/                # UI/kỹ thuật dùng chung, không chứa business rule
```

## Quy tắc phụ thuộc

- Mỗi module tự sở hữu nghiệp vụ và dữ liệu của mình. Module khác chỉ dùng public API ở `index.ts`.
- `domain` không phụ thuộc React, browser storage hay framework.
- `application` điều phối nghiệp vụ qua domain contract, không phụ thuộc adapter cụ thể.
- `infrastructure` hiện thực repository contract và chứa chi tiết I/O.
- `presentation` nhận use case từ composition root; không tự chọn adapter.
- `app/composition.ts` là nơi ghép use case với adapter. Thay adapter localStorage bằng API tại đây khi có backend.
- Giữ phụ thuộc giữa các module một chiều. Chỉ chuyển code sang `shared` khi thực sự dùng chung và không chứa quy tắc nghiệp vụ.

Module `content` hiện có luồng CRUD cơ bản và localStorage làm adapter mẫu. Có thể thêm `media`, `taxonomy`, `users` cùng cấp trong `src/modules`, mỗi module có ranh giới riêng. Đây là base frontend; backend/API thật chưa được tạo trong repo này.
