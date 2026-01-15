import { createBrowserRouter } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout'
import Home from '../pages/Home/Home'
import Meditation from '../pages/Meditation/Meditation'
import DailyQuote from '../pages/DailyQuote/DailyQuote'
import Learn from '../pages/Learn/Learn'
import LessonDetail from '../pages/Learn/LessonDetail'
import Notes from '../pages/Notes/Notes'
import Progress from '../pages/Progress/Progress'
import Settings from '../pages/Settings/Settings'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'meditation',
        element: <Meditation />,
      },
      {
        path: 'quote',
        element: <DailyQuote />,
      },
      {
        path: 'learn',
        element: <Learn />,
      },
      {
        path: 'learn/:lessonId',
        element: <LessonDetail />,
      },
      {
        path: 'notes',
        element: <Notes />,
      },
      {
        path: 'progress',
        element: <Progress />,
      },
      {
        path: 'settings',
        element: <Settings />,
      },
    ],
  },
])
