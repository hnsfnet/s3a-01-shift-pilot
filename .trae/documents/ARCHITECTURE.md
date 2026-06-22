## 1. 架构设计
```mermaid
flowchart LR
    FE["前端 React + Vite + TS"] -->|"REST API"| BE["后端 Node.js + Express"]
    BE --> DB["SQLite 数据库"]
    FE -->|"状态管理"| ZUSTAND["Zustand Store"]
    BE -->|"业务校验"| VALIDATOR["排班校验规则模块"]
```

## 2. 技术说明
- 前端：React 18 + TypeScript + Vite 5 + Tailwind CSS 3 + Zustand + Lucide React
- 后端：Node.js + Express 4 + TypeScript + better-sqlite3
- 数据库：SQLite（嵌入式，无需独立服务）
- 初始化工具：vite-init 全栈模板（react-express-ts）
- API 通信：RESTful JSON，前后端共享 TypeScript 类型定义

## 3. 路由定义
| 前端路由 | 页面/组件 | 用途 |
|----------|-----------|------|
| / | Dashboard | 首页仪表盘，展示运营摘要 |
| /schedule | ScheduleCalendar | 周排班日历视图 |
| /leave | LeavePanel | 请假管理面板 |

## 4. API 定义

### 4.1 通用类型
```typescript
export interface Store {
  id: number;
  name: string;
  address: string;
}

export interface Position {
  id: number;
  name: string;
}

export interface Skill {
  id: number;
  name: string;
}

export interface Employee {
  id: number;
  name: string;
  storeId: number;
  positionId: number;
  skillIds: number[];
  availableSlots: TimeSlot[];
  weeklyHoursLimit: number;
}

export interface TimeSlot {
  dayOfWeek: number; // 0-6 (周日-周六)
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
}

export interface Shift {
  id: number;
  storeId: number;
  date: string;      // "YYYY-MM-DD"
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
  positionId: number;
  requiredSkillIds: number[];
  employeeId: number | null;
}

export interface LeaveRequest {
  id: number;
  employeeId: number;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  type: 'annual' | 'sick' | 'personal';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface ValidationWarning {
  type: 'understaffed' | 'skill_mismatch' | 'time_conflict' | 'over_hours';
  severity: 'error' | 'warning';
  message: string;
}
```

### 4.2 接口列表
| 方法 | 路径 | 用途 |
|------|------|------|
| GET | /api/stores | 获取门店列表 |
| GET | /api/employees?storeId= | 获取门店员工列表（含岗位、技能、可工作时段） |
| GET | /api/positions | 获取岗位列表 |
| GET | /api/skills | 获取技能列表 |
| GET | /api/shifts?storeId=&weekStart= | 获取指定门店指定周的排班 |
| POST | /api/shifts | 创建班次 |
| PUT | /api/shifts/:id | 更新班次 |
| DELETE | /api/shifts/:id | 删除班次 |
| POST | /api/shifts/validate | 校验班次（不保存） |
| GET | /api/leaves?storeId=&status= | 获取请假申请列表 |
| PUT | /api/leaves/:id/approve | 批准请假 |
| PUT | /api/leaves/:id/reject | 拒绝请假 |
| POST | /api/leaves | 创建请假申请 |
| GET | /api/summary?storeId= | 获取首页运营摘要数据 |

## 5. 后端架构图
```mermaid
flowchart TD
    ROUTER["路由层 routes/"] --> CTRL["控制层 controllers/"]
    CTRL --> SVC["服务层 services/"]
    SVC --> VALID["校验规则 rules/"]
    SVC --> REPO["数据访问层 repositories/"]
    REPO --> DB["SQLite 数据库"]
    SVC --> SHARED["shared/ 共享类型"]
    CTRL --> SHARED
```

模块拆分：
- `api/routes/` —— express 路由定义
- `api/controllers/` —— 请求处理、响应格式化
- `api/services/` —— 业务逻辑
- `api/rules/` —— 排班校验规则
- `api/repositories/` —— SQLite 数据访问
- `api/db/` —— 数据库连接、初始化、种子数据
- `shared/types.ts` —— 前后端共享类型

## 6. 数据模型

### 6.1 ER 图
```mermaid
erDiagram
    STORE ||--o{ EMPLOYEE : "拥有"
    STORE ||--o{ SHIFT : "拥有"
    POSITION ||--o{ EMPLOYEE : "任职"
    POSITION ||--o{ SHIFT : "要求"
    EMPLOYEE }o--o{ SKILL : "具备"
    SHIFT }o--o{ SKILL : "要求"
    EMPLOYEE ||--o{ LEAVE_REQUEST : "提交"
    EMPLOYEE ||--o{ SHIFT : "被指派"
    STORE {
        int id PK
        string name
        string address
    }
    POSITION {
        int id PK
        string name
    }
    SKILL {
        int id PK
        string name
    }
    EMPLOYEE {
        int id PK
        string name
        int store_id FK
        int position_id FK
        string available_slots JSON
        int weekly_hours_limit
    }
    EMPLOYEE_SKILL {
        int employee_id FK
        int skill_id FK
    }
    SHIFT {
        int id PK
        int store_id FK
        string date
        string start_time
        string end_time
        int position_id FK
        int employee_id FK
    }
    SHIFT_SKILL {
        int shift_id FK
        int skill_id FK
    }
    LEAVE_REQUEST {
        int id PK
        int employee_id FK
        string start_date
        string end_date
        string start_time
        string end_time
        string type
        string reason
        string status
        string created_at
    }
```

### 6.2 DDL 与初始数据
```sql
-- 门店
CREATE TABLE stores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  address TEXT
);

-- 岗位
CREATE TABLE positions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

-- 技能
CREATE TABLE skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

-- 员工
CREATE TABLE employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  store_id INTEGER NOT NULL REFERENCES stores(id),
  position_id INTEGER NOT NULL REFERENCES positions(id),
  available_slots TEXT NOT NULL DEFAULT '[]',
  weekly_hours_limit INTEGER NOT NULL DEFAULT 40
);

-- 员工-技能 关联
CREATE TABLE employee_skills (
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  skill_id INTEGER NOT NULL REFERENCES skills(id),
  PRIMARY KEY (employee_id, skill_id)
);

-- 班次
CREATE TABLE shifts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  store_id INTEGER NOT NULL REFERENCES stores(id),
  date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  position_id INTEGER NOT NULL REFERENCES positions(id),
  employee_id INTEGER REFERENCES employees(id)
);

-- 班次-所需技能 关联
CREATE TABLE shift_skills (
  shift_id INTEGER NOT NULL REFERENCES shifts(id),
  skill_id INTEGER NOT NULL REFERENCES skills(id),
  PRIMARY KEY (shift_id, skill_id)
);

-- 请假申请
CREATE TABLE leave_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('annual','sick','personal')),
  reason TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  created_at TEXT NOT NULL
);

-- 初始数据
INSERT INTO stores (name, address) VALUES
  ('中心店', '上海市静安区南京西路1688号'),
  ('浦东店', '上海市浦东新区陆家嘴环路500号');

INSERT INTO positions (name) VALUES ('收银员'),('理货员'),('店长'),('保洁员');

INSERT INTO skills (name) VALUES ('收银系统操作'),('商品陈列'),('客诉处理'),('库存盘点'),('清洁作业');
```
