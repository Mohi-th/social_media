import { useAuth } from '../context/AuthContext';
import LogoutIcon from '@mui/icons-material/Logout';

const Navbar = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const initials = user.username
    ? user.username.slice(0, 2).toUpperCase()
    : '??';

  return (
    <nav className="navbar">
      <div className="navbar-brand">Social</div>

      <div className="navbar-user">
        <div
          className="navbar-avatar"
          style={{ backgroundColor: user.profilePic ? 'transparent' : (user.avatarColor || '#7c5cfc') }}
        >
          {user.profilePic ? (
            <img src={user.profilePic} alt={user.username} />
          ) : (
            initials
          )}
        </div>
        <span className="navbar-username">{user.username}</span>
        <button className="navbar-logout" onClick={logout} title="Logout">
          <LogoutIcon style={{ fontSize: 16, marginRight: 4 }} />
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
