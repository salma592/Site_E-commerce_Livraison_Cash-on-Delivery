import React from 'react';
import { Link } from 'react-router-dom';

function PubliciteItem({ pub, onDelete }) {
    return (
        <div className="card mb-3">
            <div className="row no-gutters">
                <div className="col-md-3">
                    {pub.image_url && (
                        <img 
                            src={`http://localhost/api/${pub.image_url}`} 
                            className="card-img"
                            alt={pub.titre}
                            style={{ maxHeight: '150px', objectFit: 'cover' }}
                        />
                    )}
                </div>
                <div className="col-md-9">
                    <div className="card-body">
                        <h5 className="card-title">{pub.titre}</h5>
                        <p className="card-text text-muted">
                            {new Date(pub.date_debut).toLocaleDateString()} - {new Date(pub.date_fin).toLocaleDateString()}
                        </p>
                        <div className="d-flex justify-content-between align-items-center">
                            <span className={`badge ${pub.statut === 'actif' ? 'badge-success' : 'badge-secondary'}`}>
                                {pub.statut}
                            </span>
                            <div>
                                <Link 
                                    to={`/publicite/modifier/${pub.id}`} 
                                    className="btn btn-sm btn-outline-primary mr-2"
                                >
                                    Modifier
                                </Link>
                                <button 
                                    onClick={() => onDelete(pub.id)} 
                                    className="btn btn-sm btn-outline-danger"
                                >
                                    Supprimer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PubliciteItem;