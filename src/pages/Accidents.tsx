import React, { useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Archive,
  CheckCircle,
  Download,
  Filter,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Accident, AccidentNature, TaskStatus } from '../types';
import * as XLSX from 'xlsx';

const Accidents: React.FC = () => {
  const { accidents, addAccident, updateAccident, deleteAccident } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);
  const [editingAccident, setEditingAccident] = useState<Accident | null>(null);
  const [viewingAccident, setViewingAccident] = useState<Accident | null>(null);
  const [deletingAccidentId, setDeletingAccidentId] = useState<string | null>(null);
  const [archivingAccidentId, setArchivingAccidentId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all');
  const [filterNature, setFilterNature] = useState<AccidentNature | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);

  const [formData, setFormData] = useState({
    reportNumber: '',
    unit: '',
    date: '',
    nature: 'مادية' as AccidentNature,
    assignedTo: '',
    status: 'pending' as TaskStatus,
    notes: '',
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: boolean }>({});

  const resetForm = () => {
    setFormData({
      reportNumber: '',
      unit: '',
      date: '',
      nature: 'مادية',
      assignedTo: '',
      status: 'pending',
      notes: '',
    });
    setFormErrors({});
    setEditingAccident(null);
  };

  const handleOpenModal = (accident?: Accident) => {
    if (accident) {
      setEditingAccident(accident);
      setFormData({
        reportNumber: accident.reportNumber,
        unit: accident.unit,
        date: accident.date,
        nature: accident.nature,
        assignedTo: accident.assignedTo,
        status: accident.status,
        notes: accident.notes || '',
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    resetForm();
  };

  const validateForm = () => {
    const errors: { [key: string]: boolean } = {};
    if (!formData.reportNumber) errors.reportNumber = true;
    if (!formData.unit) errors.unit = true;
    if (!formData.date) errors.date = true;
    if (!formData.assignedTo) errors.assignedTo = true;

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (editingAccident) {
      updateAccident(editingAccident.id, formData);
    } else {
      addAccident(formData);
    }

    handleCloseModal();
  };

  const handleView = (accident: Accident) => {
    setViewingAccident(accident);
    setShowViewModal(true);
  };

  const handleComplete = (accidentId: string) => {
    updateAccident(accidentId, { status: 'completed' });
  };

  const handleDelete = (accidentId: string) => {
    setDeletingAccidentId(accidentId);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (deletingAccidentId) {
      deleteAccident(deletingAccidentId);
    }
    setShowDeleteConfirm(false);
    setDeletingAccidentId(null);
  };

  const handleArchive = (accidentId: string) => {
    setArchivingAccidentId(accidentId);
    setShowArchiveConfirm(true);
  };

  const confirmArchive = () => {
    if (archivingAccidentId) {
      updateAccident(archivingAccidentId, { status: 'archived' });
    }
    setShowArchiveConfirm(false);
    setArchivingAccidentId(null);
  };

  const exportToExcel = () => {
    const exportData = filteredAccidents.map(accident => ({
      'رقم المحضر': accident.reportNumber,
      'الوحدة': accident.unit,
      'التاريخ': new Date(accident.date).toLocaleDateString('ar-SA'),
      'الطبيعة': accident.nature,
      'المكلف': accident.assignedTo,
      'الحالة': getStatusLabel(accident.status),
      'الملاحظات': accident.notes || '',
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'حوادث المرور');
    XLSX.writeFile(wb, `حوادث_المرور_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const getStatusLabel = (status: TaskStatus) => {
    const labels: { [key: string]: string } = {
      pending: 'قيد الانتظار',
      'in-progress': 'قيد التنفيذ',
      completed: 'مكتملة',
      overdue: 'متأخرة',
      archived: 'مؤرشفة',
    };
    return labels[status];
  };

  const getStatusColor = (status: TaskStatus) => {
    const colors: { [key: string]: string } = {
      pending: 'bg-slate-100 text-slate-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800',
      archived: 'bg-gray-100 text-gray-800',
    };
    return colors[status];
  };

  const getNatureColor = (nature: AccidentNature) => {
    const colors: { [key: string]: string } = {
      'مادية': 'bg-amber-100 text-amber-800',
      'جسدية': 'bg-red-100 text-red-800',
      'قاتلة': 'bg-red-900 text-white',
    };
    return colors[nature];
  };

  const filteredAccidents = accidents
    .filter(accident => accident.status !== 'archived')
    .filter(accident => {
      const matchesSearch = accident.reportNumber.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || accident.status === filterStatus;
      const matchesNature = filterNature === 'all' || accident.nature === filterNature;
      return matchesSearch && matchesStatus && matchesNature;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">حوادث المرور</h2>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>حادث جديد</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="البحث عن رقم محضر..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white"
          >
            <Filter className="w-5 h-5" />
            <span>فلترة</span>
          </button>

          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          >
            <Download className="w-5 h-5" />
            <span>تصدير Excel</span>
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                الحالة
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as TaskStatus | 'all')}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-600 dark:text-white"
              >
                <option value="all">الكل</option>
                <option value="pending">قيد الانتظار</option>
                <option value="in-progress">قيد التنفيذ</option>
                <option value="completed">مكتملة</option>
                <option value="overdue">متأخرة</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                الطبيعة
              </label>
              <select
                value={filterNature}
                onChange={(e) => setFilterNature(e.target.value as AccidentNature | 'all')}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-600 dark:text-white"
              >
                <option value="all">الكل</option>
                <option value="مادية">مادية</option>
                <option value="جسدية">جسدية</option>
                <option value="قاتلة">قاتلة</option>
              </select>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  رقم المحضر
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  الوحدة
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  التاريخ
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  الطبيعة
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  المكلف
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  الحالة
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAccidents.map(accident => (
                <tr
                  key={accident.id}
                  className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  <td className="py-3 px-4 text-slate-800 dark:text-white font-medium">
                    {accident.reportNumber}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    {accident.unit}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    {new Date(accident.date).toLocaleDateString('ar-SA')}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getNatureColor(
                        accident.nature
                      )}`}
                    >
                      {accident.nature}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    {accident.assignedTo}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        accident.status
                      )}`}
                    >
                      {getStatusLabel(accident.status)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleView(accident)}
                        className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg transition-colors"
                        title="معاينة"
                      >
                        <Eye className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal(accident)}
                        className="p-2 hover:bg-amber-100 dark:hover:bg-amber-900 rounded-lg transition-colors"
                        title="تعديل"
                      >
                        <Edit className="w-4 h-4 text-amber-600" />
                      </button>
                      {accident.status !== 'completed' && (
                        <button
                          onClick={() => handleComplete(accident.id)}
                          className="p-2 hover:bg-green-100 dark:hover:bg-green-900 rounded-lg transition-colors"
                          title="إنجاز"
                        >
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </button>
                      )}
                      <button
                        onClick={() => handleArchive(accident.id)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-lg transition-colors"
                        title="أرشفة"
                      >
                        <Archive className="w-4 h-4 text-slate-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(accident.id)}
                        className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredAccidents.length === 0 && (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400">
              لا توجد حوادث
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                {editingAccident ? 'تعديل الحادث' : 'حادث جديد'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    رقم المحضر <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.reportNumber}
                    onChange={(e) => setFormData({ ...formData, reportNumber: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 dark:bg-slate-700 dark:text-white ${
                      formErrors.reportNumber
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-slate-300 dark:border-slate-600 focus:ring-primary-500'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    الوحدة <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 dark:bg-slate-700 dark:text-white ${
                      formErrors.unit
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-slate-300 dark:border-slate-600 focus:ring-primary-500'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    التاريخ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 dark:bg-slate-700 dark:text-white ${
                      formErrors.date
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-slate-300 dark:border-slate-600 focus:ring-primary-500'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    الطبيعة <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.nature}
                    onChange={(e) =>
                      setFormData({ ...formData, nature: e.target.value as AccidentNature })
                    }
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
                  >
                    <option value="مادية">مادية</option>
                    <option value="جسدية">جسدية</option>
                    <option value="قاتلة">قاتلة</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  المكلف <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.assignedTo}
                  onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 dark:bg-slate-700 dark:text-white ${
                    formErrors.assignedTo
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-slate-300 dark:border-slate-600 focus:ring-primary-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  ملاحظات
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
                />
              </div>

              {editingAccident && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    الحالة
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as TaskStatus })
                    }
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
                  >
                    <option value="pending">قيد الانتظار</option>
                    <option value="in-progress">قيد التنفيذ</option>
                    <option value="completed">مكتملة</option>
                    <option value="overdue">متأخرة</option>
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg transition-colors"
                >
                  {editingAccident ? 'حفظ التعديلات' : 'إضافة الحادث'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewModal && viewingAccident && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full">
            <div className="border-b border-slate-200 dark:border-slate-700 p-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                تفاصيل الحادث
              </h3>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    رقم المحضر
                  </h4>
                  <p className="text-slate-800 dark:text-white font-medium">
                    {viewingAccident.reportNumber}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    الوحدة
                  </h4>
                  <p className="text-slate-800 dark:text-white">{viewingAccident.unit}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    التاريخ
                  </h4>
                  <p className="text-slate-800 dark:text-white">
                    {new Date(viewingAccident.date).toLocaleDateString('ar-SA')}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    الطبيعة
                  </h4>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getNatureColor(
                      viewingAccident.nature
                    )}`}
                  >
                    {viewingAccident.nature}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    المكلف
                  </h4>
                  <p className="text-slate-800 dark:text-white">{viewingAccident.assignedTo}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    الحالة
                  </h4>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      viewingAccident.status
                    )}`}
                  >
                    {getStatusLabel(viewingAccident.status)}
                  </span>
                </div>
              </div>

              {viewingAccident.notes && (
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    ملاحظات
                  </h4>
                  <p className="text-slate-800 dark:text-white">{viewingAccident.notes}</p>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 p-6">
              <button
                onClick={() => setShowViewModal(false)}
                className="w-full py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full mb-4">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
                تأكيد الحذف
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                هل أنت متأكد من حذف هذا الحادث؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={confirmDelete}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg transition-colors"
                >
                  نعم، احذف
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showArchiveConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full mb-4">
                <Archive className="w-8 h-8 text-slate-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
                تأكيد الأرشفة
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                هل أنت متأكد من أرشفة هذا الحادث؟
              </p>
              <div className="flex gap-3">
                <button
                  onClick={confirmArchive}
                  className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-3 rounded-lg transition-colors"
                >
                  نعم، أرشف
                </button>
                <button
                  onClick={() => setShowArchiveConfirm(false)}
                  className="flex-1 py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accidents;
