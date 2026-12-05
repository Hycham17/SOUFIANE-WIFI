import { Link, useForm } from "@inertiajs/react";
import React from "react";

const ClientsList = ({ clients = [] }) => { 
    const {delete:deletee}=useForm()
    return (
        <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <a href={route("clients.export")} className="bg-main">
                export
            </a>
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Clients
                    </h2>
                    <p className="text-sm text-gray-500">Manage your clients</p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600">
                    {clients.length} Clients
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                            <th className="px-6 py-4">#</th>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Phone</th>
                            <th className="px-6 py-4">Code</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                        {clients.length > 0 ? (
                            clients.map((client, index) => (
                                <tr
                                    key={client.id}
                                    className="transition hover:bg-gray-50"
                                >
                                    <td className="px-6 py-4 text-gray-500">
                                        {index + 1}
                                    </td>

                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {client.name}
                                    </td>

                                    <td className="px-6 py-4 text-gray-600">
                                        {client.phone}
                                    </td>

                                    <td className="px-6 py-4">
                                        <span className="rounded-md bg-gray-100 px-2.5 py-1 font-mono text-xs text-gray-700">
                                            {client.code}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4 text-right">
                                        <Link href={route('clients.edit',client.id)} className="mr-3 text-blue-600 hover:text-blue-800">
                                            Edit
                                        </Link>

                                        <button onClick={()=>
                                            deletee(route('clients.delete',client.id))} className="text-red-600 hover:text-red-800">
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan="5"
                                    className="px-6 py-12 text-center text-gray-500"
                                >
                                    No clients found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ClientsList;
