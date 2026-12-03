import { Lock, LockOpen } from 'lucide-react';

function formatDate(value) {
  return new Date(value).toLocaleDateString('vi-VN');
}

export function UsersTable({ users, meId, onToggleLock }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-black/5">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-line bg-neutral-50 text-xs text-ink-600">
          <tr>
            <th className="px-4 py-2.5 font-medium">Người dùng</th>
            <th className="px-4 py-2.5 font-medium">Vai trò</th>
            <th className="px-4 py-2.5 font-medium">Trạng thái</th>
            <th className="px-4 py-2.5 text-right font-medium">Project / Task</th>
            <th className="px-4 py-2.5 font-medium">Ngày tạo</th>
            <th className="px-4 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((user) => (
            <tr key={user.id}>
              <td className="px-4 py-2.5">
                <p className="font-medium">{user.name}</p>
                <p className="text-xs text-ink-600">{user.email}</p>
              </td>
              <td className="px-4 py-2.5">
                <span className={`rounded px-1.5 py-0.5 text-xs ${user.role === 'ADMIN' ? 'bg-neutral-900 text-white' : 'bg-neutral-100'}`}>{user.role}</span>
              </td>
              <td className="px-4 py-2.5">
                {user.isLocked ? <Badge className="bg-red-50 text-p1">Đã khóa</Badge> : user.isVerified ? <Badge className="bg-green-50 text-green-800">Hoạt động</Badge> : <Badge className="bg-amber-50 text-amber-800">Chưa xác thực</Badge>}
              </td>
              <td className="px-4 py-2.5 text-right tabular-nums">{user.projectCount} / {user.taskCount}</td>
              <td className="px-4 py-2.5 text-ink-600">{formatDate(user.createdAt)}</td>
              <td className="px-4 py-2.5 text-right">
                {user.id !== meId && (
                  <button type="button" className="btnGhost text-xs" onClick={() => onToggleLock(user)}>
                    {user.isLocked ? <><LockOpen className="size-3.5" /> Mở khóa</> : <><Lock className="size-3.5" /> Khóa</>}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Badge({ className, children }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs ${className}`}>{children}</span>;
}
