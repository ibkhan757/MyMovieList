# MovieVault

**Course:** INST 377 - Group Project  
**University of Maryland, College Park**

## 📖 Description

MovieVault is a dynamic web application designed to help users discover movies based on their favorite genres and manage a personal, persistent watchlist.

The application leverages an external API (Advanced Movie Search via RapidAPI) to fetch real-time movie data. It uses a **Node.js/Express** back-end connected to a **MongoDB Atlas** database to store user selections permanently. The front end visualizes data using **Chart.js** to display movie ratings and uses **Swiper.js** to present search results in an interactive carousel.

## 🎯 Target Browsers

This application is designed as a responsive web app and has been tested for compatibility on:

- **Desktop:** Google Chrome, Mozilla Firefox, Safari, Microsoft Edge
- **Mobile:** iOS Safari (iPhone), Chrome for Android

## 🔗 Developer Manual

For detailed instructions on how to install, run, and maintain this application, please refer to the **Developer Manual** section below.

---

# Developer Manual

**Audience:** Future developers and contributors.

This manual provides the technical details necessary to install dependencies, run the server locally, and understand the API endpoints used in the MovieVault application.

## ⚙️ Installation

### 1. Prerequisities

- **Node.js** and **npm** installed on your machine.
- A **MongoDB Atlas** account (or local MongoDB instance).
- A **RapidAPI** key for the "Advanced Movie Search" API.

### 2. Clone and Install

Clone the repository to your local machine and install the necessary dependencies:

```bash
git clone <your-repository-url>
cd MovieVault
npm install
```
