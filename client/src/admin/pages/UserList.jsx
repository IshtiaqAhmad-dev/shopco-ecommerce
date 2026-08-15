import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { fetchUsers, updateUserRole, toggleUserBlock, deleteUser } from '../api/adminApi';

const UserList = () => {
  const currentUser = useSelector((state) => state.auth?.user);
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetchUsers({ page, limit: 10, search });
      setUsers(res.data || []);
      setPages(res.pages || 1);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  const handleRoleToggle = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      setBusyId(user._id);
      await updateUserRole(user._id, newRole);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update role');
    } finally {
      setBusyId(null);
    }
  };

  const handleBlockToggle = async (user) => {
    try {
      setBusyId(user._id);
      await toggleUserBlock(user._id);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update user');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      setBusyId(id);
      await deleteUser(id);
      setConfirmId(null);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete user');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold">Users</h2>
        <p className="text-sm text-gray-500">Manage customer and admin accounts</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-72 focus:outline-none focus:ring-1 focus:ring-black"
            />
            <button
              type="submit"
              className="text-sm px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
            >
              Search
            </button>
          </form>
        </div>

        {error && <p className="text-sm text-red-600 px-4 pt-3">{error}</p>}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="py-3 px-4 font-normal">User</th>
                <th className="py-3 px-4 font-normal">Role</th>
                <th className="py-3 px-4 font-normal">Status</th>
                <th className="py-3 px-4 font-normal">Joined</th>
                <th className="py-3 px-4 font-normal">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-gray-400">
                    Loading...
                  </td>
                </tr>
              )}
              {!loading && users.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-gray-400">
                    No users found.
                  </td>
                </tr>
              )}
              {!loading &&
                users.map((u) => {
                  const isSelf = currentUser && currentUser._id === u._id;
                  return (
                    <tr key={u._id} className="border-b border-gray-50 last:border-0">
                      <td className="py-3 px-4">
                        <p className="font-medium">{u.name}</p>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                            u.role === 'admin'
                              ? 'bg-black text-white'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            u.isBlocked
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {u.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 flex-wrap">
                          <button
                            onClick={() => handleRoleToggle(u)}
                            disabled={isSelf || busyId === u._id}
                            className="text-xs underline disabled:opacity-30 disabled:no-underline"
                          >
                            {u.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                          </button>
                          <button
                            onClick={() => handleBlockToggle(u)}
                            disabled={isSelf || busyId === u._id}
                            className="text-xs underline disabled:opacity-30 disabled:no-underline"
                          >
                            {u.isBlocked ? 'Unblock' : 'Block'}
                          </button>
                          <button
                            onClick={() => setConfirmId(u._id)}
                            disabled={isSelf || busyId === u._id}
                            className="text-xs underline text-red-600 disabled:opacity-30 disabled:no-underline"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between p-4 border-t border-gray-100 text-sm">
          <span className="text-gray-500">
            Page {page} of {pages}
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 rounded-lg border border-gray-200 disabled:opacity-40"
            >
              ←
            </button>
            <button
              disabled={page >= pages}
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              className="w-8 h-8 rounded-lg border border-gray-200 disabled:opacity-40"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {confirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-semibold text-lg mb-2">Delete user?</h3>
            <p className="text-sm text-gray-500 mb-6">
              This will permanently delete the user account.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmId(null)}
                className="px-4 py-2 text-sm rounded-lg border border-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmId)}
                disabled={busyId === confirmId}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white disabled:opacity-50"
              >
                {busyId === confirmId ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
