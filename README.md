# VidyaSetu — School Management System

A modern, responsive School Management System built with **React**, **Vite**, **Tailwind CSS**, **Recharts**, and **Lucide Icons**.

## Live Demo
- **GitHub Pages:** https://manthandchauhan109-arch.github.io/school-management-system/

## Modules Included
- **Dashboard** — KPI summary cards, Attendance Trend bar chart, Fee Summary donut chart, Class Enrollment, Notices & Upcoming Events
- **Students** — Add/Edit/Delete student directory (capped at max **50 students**), search & class filter, CSV export, print-ready Student ID Card
- **Teachers & Staff** — Faculty profiles, payroll summary, attendance status toggle
- **Attendance** — Daily class-wise roll call (`Present`, `Absent`, `Late`, `Leave`), Mark All Present, cumulative attendance %
- **Timetable & Homework** — Mon–Sat weekly schedule per class and homework assignment tracker
- **Exams & Results** — Exam scheduling, marks entry, auto percentage/grade/rank calculation, printable Digital Report Card
- **Fees & Finance** — Fee collection (`UPI`, `Card`, `Net Banking`, `Cash`), status filter, invoices, printable Fee Receipt, expenses log
- **Library** — Book catalog, issue/return workflow, overdue late-fine calculation
- **Transport** — Bus routes, stops, driver contact details, seat occupancy
- **Notices & Events** — Audience-filtered notice board and event calendar
- **Settings** — School profile editor, JSON backup export/import, reset sample data

## Features
- Role Switcher (`Admin`, `Teacher`, `Parent`) in the header
- Automatic data persistence in browser `localStorage`
- Print-ready ID Cards, Fee Receipts, and Report Cards

## Run Locally
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
```
