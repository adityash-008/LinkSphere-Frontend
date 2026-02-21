import axios from 'axios';
import React from 'react'  
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {BASE_URL} from '../utils/constants'
import { useEffect, useRef, useState } from 'react';
import {removeUser} from '../utils/userSlice'

const NavBar = () => {
  const user = useSelector((store) => store.user)
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [cachedPreview, setCachedPreview] = useState("");

  const dropdownRef = useRef(null);
  const handleLogOut = async (e) => {
    e.preventDefault();
    try {
      await axios.post(BASE_URL + "/logout", {}, { withCredentials: true });
      // Close dropdown after logout
      if (dropdownRef.current) {
        dropdownRef.current.blur();
      }
      dispatch(removeUser());
      return navigate('/login')
    } catch (err) {
      console.error(err)
    }
  }

  const defaultProfileImg = "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp";
  const previewStorageKey = user?._id
    ? `devtinder_profile_preview_${user._id}`
    : user?.email
      ? `devtinder_profile_preview_${user.email}`
      : "devtinder_profile_preview_guest";

  useEffect(() => {
    const cached = localStorage.getItem(previewStorageKey) || "";
    setCachedPreview(cached);
  }, [previewStorageKey]);

  const dbAvatar = user?.photoURL || user?.photoUrl || user?.profileImage || "";
  const isPlaceholderAvatar =
    !dbAvatar ||
    dbAvatar.includes("creditcard.webp");
  const avatarSrc = isPlaceholderAvatar
    ? (cachedPreview || defaultProfileImg)
    : dbAvatar;

  return (
    <div className="navbar bg-base-300 shadow-sm">
      <div className="flex-1">
        <Link to="/" className="btn btn-ghost text-xl">DevTinder</Link>
      </div>
      <div className="flex-1 flex justify-center">
        {user && (
          <div className="inline-flex rounded-full border border-primary overflow-hidden shadow-sm">
            <Link
              to="/connections"
              className="px-4 py-2 text-sm font-medium text-primary hover:bg-primary hover:text-primary-content transition-colors"
            >
              Connections
            </Link>
            <Link
              to="/requests"
              className="px-4 py-2 text-sm font-medium text-primary border-l border-primary hover:bg-primary hover:text-primary-content transition-colors"
            >
              Requests
            </Link>
          </div>
        )}
      </div>
      <div className="flex-1 flex justify-end">
        <div className="dropdown dropdown-bottom dropdown-end mx-6 flex items-center gap-2">
          {user && (
            <>
              <span className="font-semibold text-base text-neutral-content">Welcome, {user.firstName}</span>
              <div
                tabIndex={0}
                role="button"
                className="btn btn-ghost btn-circle avatar"
              >
                <div className="w-10 rounded-full">
                  <img
                    alt="User profile"
                    src={avatarSrc}
                  />
                </div>
              </div>
              <ul
                tabIndex="-1"
                className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-2 w-52 p-2 shadow left-1/2 -translate-x-1/2"
                style={{ minWidth: '10rem' }}
              >
                <li>
                  <Link
                    to="/profile/edit"
                    className="menu-item justify-between hover:bg-base-200 hover:text-primary"
                    style={{ display: 'block', width: '100%' }}
                  >
                    Profile
                  </Link>
                </li>
                <li>
                  <a
                    className="menu-item hover:bg-base-200 hover:text-primary"
                    style={{ display: 'block', width: '100%' }}
                  >
                    Settings
                  </a>
                </li>
                <li>
                  <button
                    ref={dropdownRef}
                    onClick={handleLogOut}
                    className="menu-item w-full text-left bg-transparent border-none p-2 hover:bg-base-200 hover:text-primary cursor-pointer"
                    style={{ outline: 'none' }}
                  >
                    Logout
                  </button>
                </li>
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default NavBar;
