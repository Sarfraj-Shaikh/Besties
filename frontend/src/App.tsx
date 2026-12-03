import { Suspense, lazy } from "react"
import { Route, Routes } from "react-router-dom"
import { Toaster } from "react-hot-toast"

// LANDING PAGE
import Home from "./pages/Home"

// AUTHENTICATION
const Login = lazy(() => import("./pages/Auth/Login"));
const Signup = lazy(() => import("./pages/Auth/Signup"));

// APP
const AppLayout = lazy(() => import("./pages/App/Layout"));
const MyPosts = lazy(() => import("./pages/App/MyPosts"));
const Friends = lazy(() => import("./pages/App/Friends"));

// COMMUNICATION
const AudioCall = lazy(() => import("./pages/App/Communication/AudioCall"));
const VideoCall = lazy(() => import("./pages/App/Communication/VideoCall"));
const Chats = lazy(() => import("./pages/App/Communication/Chats"));

// LAZY LOADING
import Loading from "./shared/LazyLoading";
import ProtectedPages from "./Guards/ProtectedPages";
import AuthGuard from "./Guards/AuthGuard";

const App = () => {
  return (
    <>
      <Routes>

        {/* LANDING PAGE */}
        <Route path="/" element={<Home />} />

        {/* AUTHENTICATION */}
        <Route element={<AuthGuard />}>
          <Route
            path="/login"
            element={<Suspense fallback={<Loading fullScreen />}> <Login /> </Suspense>}
          />
          <Route
            path="/signup"
            element={<Suspense fallback={<Loading fullScreen />}> <Signup /> </Suspense>}
          />
        </Route>

        {/* APP */}
        <Route element={<ProtectedPages />}>
          <Route
            path="/app"
            element={
              <Suspense fallback={<Loading fullScreen />}>
                <AppLayout />
              </Suspense>
            }>
            <Route
              path="my-posts"
              element={
                <Suspense fallback={<Loading fullScreen />}>
                  <MyPosts />
                </Suspense>
              }
            />
            <Route
              path="friends"
              element={
                <Suspense fallback={<Loading fullScreen />}>
                  <Friends />
                </Suspense>
              }
            />
            <Route
              path="chat/:id"
              element={
                <Suspense fallback={<Loading fullScreen />}>
                  <Chats />
                </Suspense>
              }
            />
            <Route
              path="call/voice/:id"
              element={
                <Suspense fallback={<Loading fullScreen />}>
                  <AudioCall />
                </Suspense>
              }
            />
            <Route
              path="call/video/:id"
              element={
                <Suspense fallback={<Loading fullScreen />}>
                  <VideoCall />
                </Suspense>
              }
            />
          </Route>
        </Route>

      </Routes>
      <Toaster />
    </>
  )
}

export default App
