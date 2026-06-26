import { Routes, Route, Navigate } from "react-router-dom";
import Body from "./components/Body";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Profile from "./components/Profile";
import Feed from "./components/Feed";
import { Provider } from "react-redux";
import appStore from "./utils/appStore";
import Connections from "./components/Connections";
import Requests from "./components/Requests";
import Chat from "./components/Chat";

function App() {
  return (
    <Provider store={appStore}>
      <Routes>
        <Route path="/" element={<Body />}>
          <Route index element={<Feed />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="profile" element={<Navigate to="/profile/edit" replace />} />
          <Route path="profile/edit" element={<Profile />} />
          <Route path="connections" element={<Connections />} />
          <Route path="chat/:connectionId" element={<Chat />} />
          <Route path="requests" element={<Requests />} />
        </Route>
      </Routes>
    </Provider>
  );
}

export default App;
