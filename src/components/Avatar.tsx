import { FamilyMember } from '../types/family';
import { getInitials } from '../lib/format';

interface AvatarProps {
  member: FamilyMember;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

export function Avatar({ member, size = 'md', className = '' }: AvatarProps) {
  const ring =
    member.gender === 'female'
      ? 'border-amber-400/50 from-amber-500/20 to-rose-500/15 text-amber-200'
      : member.gender === 'male'
      ? 'border-sky-400/40 from-sky-500/20 to-indigo-500/15 text-sky-200'
      : 'border-[#e5b454]/40 from-[#e5b454]/20 to-emerald-500/15 text-[#f3d285]';

  if (member.photoDataUrl) {
    return (
      <img
        src={member.photoDataUrl}
        alt={`${member.firstName} ${member.currentSurname}`}
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-full object-cover border-2 ${
          member.isLiving ? 'border-[#e5b454]/60' : 'border-slate-500/60 grayscale-[35%]'
        } ${className}`}
      />
    );
  }

  return (
    <div
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-full border-2 bg-gradient-to-br ${ring} font-bold flex items-center justify-center select-none ${
        !member.isLiving ? 'opacity-80' : ''
      } ${className}`}
    >
      {getInitials(member)}
    </div>
  );
}
