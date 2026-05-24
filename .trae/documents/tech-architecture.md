## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端层 (React SPA)"]
        App["App 根组件"]
        Nav["导航栏组件"]
        Background["动态背景组件"]
        TabPanel["Tab面板容器"]
        PDF["PDF工具面板"]
        MD["Markdown工具面板"]
        IMG["图片压缩面板"]
        TODO["To-Do面板"]
    end
    subgraph State["状态管理 (Zustand)"]
        AppStore["应用全局状态"]
        TodoStore["To-Do数据状态"]
    end
    subgraph Utils["工具层"]
        PDFUtils["PDF解析 (pdf.js)"]
        MDUtils["Markdown渲染 (marked)"]
        WordUtils["Word导出 (docx)"]
        ImageUtils["图片压缩 (Canvas API)"]
    end
    subgraph Storage["持久化层"]
        LS["localStorage"]
    end
    Frontend --> State
    Frontend --> Utils
    State --> Storage
    Utils --> Storage
```

## 2. 技术选型

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **样式方案**：Tailwind CSS 3
- **状态管理**：Zustand
- **路由**：无需路由（单页Tab切换）
- **图标**：Lucide React
- **PDF解析**：pdfjs-dist
- **Markdown渲染**：marked
- **Word生成**：docx
- **后端**：无（纯前端应用）

## 3. 组件定义

| 组件名 | 路径 | 职责 |
|-------|------|------|
| App | src/App.tsx | 根组件，整合所有模块 |
| DynamicBackground | src/components/DynamicBackground.tsx | 动态渐变大光斑背景 |
| GlassNav | src/components/GlassNav.tsx | 毛玻璃导航栏 |
| GlassCard | src/components/GlassCard.tsx | 通用毛玻璃卡片容器 |
| PDFTool | src/components/PDFTool.tsx | PDF上传与文本润色 |
| MarkdownTool | src/components/MarkdownTool.tsx | Markdown编辑与Word导出 |
| ImageTool | src/components/ImageTool.tsx | 图片压缩工具 |
| TodoTool | src/components/TodoTool.tsx | 交互式To-Do清单 |

## 4. 数据模型

### 4.1 Todo数据结构

```typescript
interface TodoItem {
  id: string;
  text: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  createdAt: number;
}

interface TodoStore {
  todos: TodoItem[];
  filter: 'all' | 'active' | 'completed';
  addTodo: (text: string, category: string, priority: TodoItem['priority']) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  editTodo: (id: string, updates: Partial<TodoItem>) => void;
  setFilter: (filter: 'all' | 'active' | 'completed') => void;
}
```

### 4.2 应用全局状态

```typescript
interface AppStore {
  activeTab: 'pdf' | 'markdown' | 'image' | 'todo';
  setActiveTab: (tab: 'pdf' | 'markdown' | 'image' | 'todo') => void;
}
```

## 5. 依赖清单

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.0",
    "zustand": "^4.5.0",
    "lucide-react": "^0.400.0",
    "pdfjs-dist": "^4.0.379",
    "marked": "^14.0.0",
    "docx": "^8.5.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "typescript": "^5.5.0",
    "vite": "^5.4.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

## 6. 性能优化策略

- PDF文件上传前进行大小校验（限制50MB），大文件分片读取
- 图片压缩使用 requestAnimationFrame 避免阻塞主线程
- 大图片压缩使用 OffscreenCanvas（若浏览器支持）
- 组件使用 useMemo / useCallback 减少不必要渲染
- localStorage 数据超过5MB时提示用户清理