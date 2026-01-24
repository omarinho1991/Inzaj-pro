import React from 'react';
import { ClipboardList, AlertCircle, Car, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const Dashboard: React.FC = () => {
  const { tasks, accidents } = useApp();

  const totalTasks = tasks.filter(t => t.status !== 'archived').length;
  const overdueTasks = tasks.filter(t => t.status === 'overdue').length;
  const totalAccidents = accidents.filter(a => a.status !== 'archived').length;
  const overdueAccidents = accidents.filter(
    a => a.status === 'overdue' || a.status === 'pending'
  ).length;

  const taskStatusData = [
    {
      name: 'قيد الانتظار',
      value: tasks.filter(t => t.status === 'pending').length,
      color: '#94a3b8'
    },
    {
      name: 'قيد التنفيذ',
      value: tasks.filter(t => t.status === 'in-progress').length,
      color: '#3b82f6'
    },
    {
      name: 'مكتملة',
      value: tasks.filter(t => t.status === 'completed').length,
      color: '#22c55e'
    },
    {
      name: 'متأخرة',
      value: tasks.filter(t => t.status === 'overdue').length,
      color: '#ef4444'
    },
  ];

  const accidentNatureData = [
    {
      name: 'مادية',
      value: accidents.filter(a => a.nature === 'مادية').length,
      color: '#f59e0b'
    },
    {
      name: 'جسدية',
      value: accidents.filter(a => a.nature === 'جسدية').length,
      color: '#ef4444'
    },
    {
      name: 'قاتلة',
      value: accidents.filter(a => a.nature === 'قاتلة').length,
      color: '#7f1d1d'
    },
  ];

  const StatCard = ({ icon: Icon, title, value, subtitle, color }: any) => (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-600 dark:text-slate-400 text-sm mb-2">{title}</p>
          <h3 className={`text-4xl font-bold ${color}`}>{value}</h3>
          {subtitle && (
            <p className="text-slate-500 dark:text-slate-500 text-sm mt-2">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color.replace('text-', 'bg-')}/10`}>
          <Icon className={`w-8 h-8 ${color}`} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={ClipboardList}
          title="إجمالي المهام"
          value={totalTasks}
          subtitle="المهام النشطة"
          color="text-primary-600"
        />
        <StatCard
          icon={Clock}
          title="المهام المتأخرة"
          value={overdueTasks}
          subtitle="تحتاج متابعة"
          color="text-red-600"
        />
        <StatCard
          icon={Car}
          title="حوادث المرور"
          value={totalAccidents}
          subtitle="الحوادث المسجلة"
          color="text-orange-600"
        />
        <StatCard
          icon={AlertCircle}
          title="الحوادث المعلقة"
          value={overdueAccidents}
          subtitle="تحتاج معالجة"
          color="text-amber-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
            توزيع حالات المهام
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={taskStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${((percent || 0) * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {taskStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
            توزيع الحوادث حسب الطبيعة
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={accidentNatureData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${((percent || 0) * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {accidentNatureData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4">
          المهام القادمة
        </h3>
        <div className="space-y-3">
          {tasks
            .filter(t => t.status === 'pending' || t.status === 'in-progress')
            .slice(0, 5)
            .map(task => (
              <div
                key={task.id}
                className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700 rounded-lg"
              >
                <div>
                  <h4 className="font-semibold text-slate-800 dark:text-white">
                    {task.subject}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    المكلف: {task.assignedTo}
                  </p>
                </div>
                <div className="text-left">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      task.status === 'pending'
                        ? 'bg-slate-200 text-slate-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {task.status === 'pending' ? 'قيد الانتظار' : 'قيد التنفيذ'}
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    الموعد: {new Date(task.deadline).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
