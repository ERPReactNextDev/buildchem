"use client";
import styles from "./announcement-bar.module.css";

export default function AnnouncementBar() {
  return (
    <div className={styles.announcementBar}>
      <div className={styles.content}>
        <span className={styles.icon}>📢</span>
        <p className={styles.text}>
          In observance of Rizal Day, our offices will be closed on
          <span className={styles.badge}>December 30, 2026</span>Regular operations will resume on
          <span className={styles.badge}>Regular operations will resume on January 2, 2027</span>
          Thank You
        </p>
      </div>
    </div>
  );
}
