"use client";
import styles from "./announcement-bar.module.css";

export default function AnnouncementBar() {
  return (
    <div className={styles.announcementBar}>
      <div className={styles.content}>
        <span className={styles.icon}>📢</span>
        <p className={styles.text}>
          All Buildchem Solutions branches will be closed on{" "}
          <span className={styles.badge}>November 30,</span>Regular office operations will resume on{" "}
          <span className={styles.badge}>Tuesday, December 1, 2026.</span>
          Thank You
        </p>
      </div>
    </div>
  );
}
