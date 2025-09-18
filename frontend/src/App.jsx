// src/App.js
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminLogin from './pages/AdminLogin';
import FacultyLogin from './pages/FacultyLogin';
import AdminDashboard from './pages/AdminDashboard';
import AddCourse from './pages/AddCourse';
import AddFaculty from './pages/AddFaculty';
import AllocateStudents from './pages/AllocateStudents';
import FacultyDashboard from './pages/FacultyDashboard';
import ConductExam from './pages/ConductExam';
import Addstudent from './pages/Addstudent';
import ViewCourse from './pages/ViewCourse';
import ViewStudent from './pages/ViewStudent';
import ViewFaculty from './pages/ViewFaculty';
import StudentLogin from './pages/StudentLogin';
import StudentDashboard from './pages/StudentDashboard';
import CodingPage from './pages/Coadingpage';
import FacultyViewCourses from './pages/FacultyViewCourses';
import FacultyEvaluate from './pages/FacultyEvaluate';
import ManageQuestions from './pages/ManageQuestions';
import StudentManagement from './pages/StudentManagement';
import CourseManagement from './pages/CourseManagement';
import FacultyManagement from './pages/FacultyManagement';
import AdminCourseSubmissions from './pages/AdminCourseSubmissions';


function App() {
  return (
    <>
      {/* Navbar shown on all pages */}
    

      <Routes>
        <Route path="/" element={<AdminLogin />} />
        <Route path="/faculty/login" element={<FacultyLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/add-course" element={<AddCourse />} />
        <Route path="/admin/add-faculty" element={<AddFaculty />} />
        <Route path="/admin/allocate-students" lement={<AllocateStudents />} />
        <Route path="/admin/course/:courseId/submissions" element={<AdminCourseSubmissions />} />
        
        <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
        <Route path="/faculty/conduct-exam" element={<ConductExam />} />


        <Route path="/admin/students" element={<StudentManagement />} />
        <Route path="/admin/add-student" element={<Addstudent />} />
        <Route path="/admin/viewstudent" element={<ViewStudent />} />
        <Route path="/admin/courses" element={<CourseManagement />} />
        <Route path="/admin/faculties" element={<FacultyManagement />} />


        <Route path="/admin/viewcourse" element={<ViewCourse />} />
        <Route path="/admin/viewfaculty" element={<ViewFaculty />} />
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/exam/:courseId" element={<CodingPage />} />
        <Route path="/faculty/view-courses" element={<FacultyViewCourses />} />
        <Route path="/faculty/evaluate/:courseId" element={<FacultyEvaluate />} />
        <Route path="/faculty/view-courses/:courseId" element={<ManageQuestions />} />


      </Routes>
    </>
  );
}

export default App;
