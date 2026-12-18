// Các cột task trả cho client và cách dựng cây task dùng chung giữa các service.

export const TASK_SELECT = {
  id: true,
  title: true,
  description: true,
  dueAt: true,
  hasTime: true,
  priority: true,
  isCompleted: true,
  completedAt: true,
  depth: true,
  projectId: true,
  parentId: true,
  createdAt: true,
} as const;

// Dùng cho view và search: biết task thuộc project nào, task cha tên gì.
export const TASK_WITH_CONTEXT_SELECT = {
  ...TASK_SELECT,
  project: { select: { id: true, name: true, color: true } },
  parent: { select: { id: true, title: true } },
} as const;

type FlatTask = { id: string; parentId: string | null };
type TreeNode<T> = T & { children: TreeNode<T>[] };

// Danh sách phẳng → cây, O(n). Task mồ côi (cha không nằm trong danh sách) được đưa lên làm gốc.
export function buildTaskTree<T extends FlatTask>(tasks: T[]): TreeNode<T>[] {
  const nodes = new Map<string, TreeNode<T>>(tasks.map((task) => [task.id, { ...task, children: [] }]));
  const roots: TreeNode<T>[] = [];

  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  return roots;
}
