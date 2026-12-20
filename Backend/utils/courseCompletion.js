export const getCompletion = (course, progress) => {
  const lessonIds = new Set((course.lectures || []).map((lesson) => String(lesson._id)));
  const completedIds = new Set((progress?.completedLectureIds || []).map(String));
  const completedCount = [...completedIds].filter((id) => lessonIds.has(id)).length;
  const totalLessons = lessonIds.size;
  const requiredPercentage = course.certificateCompletionPercentage ?? 100;
  const percentage = totalLessons ? Math.floor((completedCount / totalLessons) * 100) : 0;

  return {
    completedCount,
    totalLessons,
    percentage,
    requiredPercentage,
    eligible: totalLessons > 0 && percentage >= requiredPercentage,
  };
};
