import React from "react";
import AppLayout from "../../Layouts/AppLayout";

const Index = () => {
    return (
        <div dir="rtl" className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-xl font-semibold text-slate-800">Hello World</h1>
        </div>
    );
};

Index.layout = (page) => <AppLayout title="النسخ الاحتياطي">{page}</AppLayout>;

export default Index;
