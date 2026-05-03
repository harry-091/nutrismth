import { useEffect, useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { USER_ROLES } from '../../config/constants';
import { useToast } from '../../context/ToastContext';
import { getUsers, updateUserRole } from '../../services/userService';
import { formatDate, roleLabel } from '../../utils/formatters';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const { notify } = useToast();

  async function load() {
    const data = await getUsers();
    setUsers(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleRoleChange(userId, role) {
    try {
      await updateUserRole(userId, role);
      await load();
      notify({ title: 'User updated', message: 'Role changes have been saved.' });
    } catch (error) {
      notify({ title: 'Update failed', message: error.message, type: 'error' });
    }
  }

  return (
    <section className="dashboard-section">
      <PageHeader eyebrow="Users" title="User management" description="Admin-only role management for internal access." />

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Role</th>
              <th>Created</th>
              <th>Update Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.email}</td>
                <td>{roleLabel(user.role)}</td>
                <td>{formatDate(user.created_at, true)}</td>
                <td>
                  <select className="input" defaultValue={user.role} onChange={(event) => handleRoleChange(user.id, event.target.value)}>
                    {Object.values(USER_ROLES).map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
