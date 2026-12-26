import CompletionLog from "../models/completionLog.js";
import Task from "../models/task.js";

export async function getStats(_request, response) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const sevenDaysFromToday = new Date(today);
  sevenDaysFromToday.setUTCDate(sevenDaysFromToday.getUTCDate() + 7);

  const [taskCounts, spending] = await Promise.all([
    Task.aggregate([
      {
        $facet: {
          total: [{ $count: "count" }],
          overdue: [
            { $match: { nextDueDate: { $lt: today } } },
            { $count: "count" },
          ],
          upcoming: [
            {
              $match: {
                nextDueDate: { $gte: today, $lte: sevenDaysFromToday },
              },
            },
            { $count: "count" },
          ],
        },
      },
    ]),
    CompletionLog.aggregate([
      { $group: { _id: null, totalSpent: { $sum: "$cost" } } },
    ]),
  ]);

  const [counts = {}] = taskCounts;
  response.json({
    total: counts.total[0]?.count ?? 0,
    overdue: counts.overdue[0]?.count ?? 0,
    upcoming: counts.upcoming[0]?.count ?? 0,
    totalSpent: spending[0]?.totalSpent ?? 0,
  });
}
