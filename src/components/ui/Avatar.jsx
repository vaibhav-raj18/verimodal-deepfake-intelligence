import { cx } from '../../utils/format.js';

export default function Avatar({ initials, size = 'md', label }) {
  return (
    <span className={cx('avatar', `avatar--${size}`)} role="img" aria-label={label ?? `Avatar ${initials}`}>
      {initials}
    </span>
  );
}
