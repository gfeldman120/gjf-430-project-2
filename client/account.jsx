const shared = require('./shared.jsx');
const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');
// Root is defined here to allow functions to access it
let root;

// Handle deleting of an account
const handleDeleteAccount = (e) => {
    e.preventDefault();
    const pass = e.target.querySelector('#pass').value;

    if(!pass) {
        shared.handleError('All fields are required!');
        return false;
    }

    shared.sendPost(e.target.action, {pass});
    return false;
}

// Window for changing the password
const DeleteAccountWindow = () => {
    return (
        <div>
            <form id="deleteAccountForm" name="deleteAccountForm" onSubmit={handleDeleteAccount} action="/deleteAccount">
                <h1>Delete Account</h1>
                <label htmlFor="pass">Password: </label>
                <input id="pass" type="password" name="pass" placeholder="Retype password"/>
                <input className="formSubmit" type="submit" value="Delete account"/>
            </form>
        </div>
    );
}

// Handle changing of the password
const handleChangePassword = (e) => {
    e.preventDefault();
    const pass = e.target.querySelector('#pass').value;
    const newPass = e.target.querySelector('#newPass').value;
    const newPass2 = e.target.querySelector('#newPass2').value;

    if(!pass || !newPass || !newPass2) {
        shared.handleError('All fields are required!');
        return false;
    }

    if(newPass !== newPass2) {
        shared.handleError('Passwords do not match!');
        return false;
    }

    shared.sendPost(e.target.action, {pass, newPass, newPass2});
    return false;
}

// Window for changing the password
const ChangePasswordWindow = () => {
    return (
        <div>
            <form id="changePasswordForm" name="changePasswordForm" onSubmit={handleChangePassword} action="/changePassword">
                <h1>Change Password</h1>
                <label htmlFor="pass">Current password: </label>
                <input id="pass" type="password" name="pass" placeholder="Current password"/>
                <label htmlFor="newPass">New password: </label>
                <input id="newPass" type="password" name="newPass" placeholder="New password"/>
                <label htmlFor="newPass2">Retype new password: </label>
                <input id="newPass2" type="password" name="newPass2" placeholder="Retype new password"/>
                <input className="formSubmit" type="submit" value="Change password"/>
            </form>
        </div>
    );
}

// Handle creating a picture
const handlePictureCreation = async (e, onPictureCreated) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    try {
        const response = await fetch('/makePicture', {
            method: 'POST',
            body: formData,
        });
        const data = await response.json();
        shared.handleJSONOutput(data);
        if(data && response.ok) {
            console.log("Picture created");
            onPictureCreated();
            e.target.reset;
        }
    } catch(err) {
        shared.handleError("Error making picture!");
    }
};

// Window for making a picture
const MakePictureWindow = (props) => {
    return (
        <div>
            <form id="makePictureForm" name="makePictureForm" onSubmit={(e) => handlePictureCreation(e, props.onPictureCreated)}>
                <h1>Make Picture</h1>
                <label htmlFor="pictureName">Name</label>
                <input id="pictureName" name="name" type="text" placeholder="Picture name, default is file name"/>
                <label htmlFor="pictureImage">Image</label>
                <input id="pictureImage" name="image" type="file" accept="image/*"/>
                <label htmlFor="pictureDescription">Description</label>
                <textarea id="pictureDescription" name="description" placeholder="Description of picture"/>
                <label htmlFor="pictureTags">Tags (comma-separated)</label>
                <input id="pictureTags" name="tags" type="text" placeholder="Tags, separated by commas"/>
                <input className="formSubmit" type="submit" value="Upload picture"/>
            </form>
        </div>
    );
}

// Handle searching of pictures from this account
const handleAccountPictureSearch = (e, onParamsGot) => {
    e.preventDefault();

    const name = e.target.querySelector("#pictureName").value.trim();
    // Tags should split on ',', ignore all spaces and remove # (despite display), also removes tags that don't exist following this
    const tags = e.target.querySelector("#pictureTags").value.split(',').map(tag => tag.trim().replace('#', '')).filter(tag => tag.length > 0);
    const minLikes = e.target.querySelector("#pictureMinLikes").value;
    const date = e.target.querySelector("#pictureDate").value;
    const publicity = e.target.querySelector("#picturePublicity").value;
    const dateFilter = e.target.querySelector("#pictureDateFilter").value;
    const order = e.target.querySelector("#pictureOrder").value;

    // Adding parameters to query, only if they apply
    // Used https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams/append to learn how to append after making the URLSearchParams object
    const params = new URLSearchParams();
    if(name.length > 0) {
        params.append("name", name);
    }
    if(tags.length > 0) {
        params.append("tags", tags);
    }
    if(minLikes > 0) {
        params.append("minLikes", minLikes);
    }
    if(date && dateFilter.length > 0) {
        params.append("date", date);
        params.append("dateFilter", date);
    }
    params.append("order", order);
    params.append("publicity", publicity);

    onParamsGot(params.toString());
}

// Form used for searching pictures, similar to mainPage but less fields
const AccountPictureSearch = (props) => {
    // Used https://www.w3schools.com/tags/tag_select.asp to figure out select
    return(
        <div>
            <form id="pictureSearch"
                onSubmit={(e) => handleAccountPictureSearch(e, props.triggerReload)}
                name="pictureSearch"
                className="pictureSearch"
            >
                <h1 id="searchTitle">Search</h1>
                <label htmlFor="pictureName">Name</label>
                <input id="pictureName" type="text" name="name" placeholder="Picture name"/>
                <label htmlFor="pictureTags">Tags</label>
                <input id="pictureTags" type="text" name="tags" placeholder="Tags, separated by commas"/>
                <label htmlFor="pictureMinLikes">Minimum Likes</label>
                <input id="pictureMinLikes" type="number" min="0" name="minLikes"/>
                <label htmlFor="pictureDate">Date</label>
                <input id="pictureDate" type="date" name="date"/>
                <label htmlFor="picturePublicity">Publicity</label>
                <select id="picturePublicity" name="publicity">
                    <option value="">Show All</option>
                    <option value="public">Show Only Public</option>
                    <option value="private">Show Only Private</option>
                </select>
                <label htmlFor="pictureDateFilter">Date Filter</label>
                <select id="pictureDateFilter" name="dateFilter">
                    <option value="">No Date Filter</option>
                    <option value="same">Same Date</option>
                    <option value="before">Before Date</option>
                    <option value="after">After Date</option>
                </select>
                <label htmlFor="pictureOrder">Order</label>
                <select id="pictureOrder" name="order">
                    <option value="dateDescending">Date, Newest First</option>
                    <option value="dateAscending">Date, Oldest First</option>
                    <option value="nameA-Z">Name, A-Z</option>
                    <option value="nameZ-A">Name, Z-A</option>
                </select>
                <input id="pictureSubmit" type="submit" value="Search"/>
            </form>
        </div>
    );
}

// Handle editing of a picture
const handleAccountPictureEdit = async (e, id, description, tagsInput, isPublic, setPicture, setSaving) => {
    e.preventDefault(); 
    setSaving(true);
    try {
        const tags = tagsInput.split(',').map(tag => tag.trim().replace('#', '')).filter(tag => tag.length > 0);
        const response = await fetch('/editPictureData', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                _id: id,
                description,
                tags,
                public: isPublic
            })
        });
        const data = await response.json();
        shared.handleJSONOutput(data);
        if(!response.ok) {
            throw new Error("Something went wrong!");
        }
        setPicture(prev => ({
            ...prev,
            description: data.description,
            tags: data.tags,
            public: data.public
        }));
        shared.handleMessage('Picture updated successfully!');
    } catch (err) {
        shared.handleError('Error editing picture!');
    // No matter what happens, ensure saving is done and can be tried again
    } finally {
        setSaving(false);
    }
}

// Delete picture
const handleDelete = async (id, deleting, setDeleting) => {
    if (deleting) return;
    setDeleting(true);
    try {
        const response = await fetch('/deletePicture', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                _id: id
            })
        });
        if(!response.ok) {
            throw new Error("Something went wrong!");
        }
        const data = await response.json();
        shared.handleJSONOutput(data);
        shared.renderPage(root, <AccountListApp/>);
    } catch (err) {
        shared.handleError('Error deleting picture!');
    // Ensure deleting is done for sake of preventing repeating
    } finally {
        setDeleting(false);
    }
}

// Show all details of an image, must stay seperate from mainPage due to functionality differences
const AccountPictureDetails = (props) => {
    useEffect(() => {
        shared.removeSidebar(true);
        return () => shared.removeSidebar(false);
    }, []);
    const [picture, setPicture] = useState(null);
    // States for editable fields
    const [description, setDescription] = useState('');
    const [tagsInput, setTagsInput] = useState('');
    const [isPublic, setIsPublic] = useState(true);
    // States to prevent spam or repeating
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const getPicture = async () => {
            try {
                const response = await fetch(`/getPictureData?_id=${props.id}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });
                if(!response.ok) {
                    throw new Error("Something went wrong!");
                }
                const data = await response.json();
                shared.handleJSONOutput(data);
                // Fill form fields with data
                setPicture(data);
                setDescription(data.description || '');
                setTagsInput((data.tags || []).join(', '));
                setIsPublic(data.public);
            } catch (err) {
                shared.handleError(err.message || 'Error loading picture!');
            }
        };
        getPicture();
    }, [props.id]);

    if(picture) {
        return (
            <div className="content">
                <div className="pictureDetailsContainer">
                    <div className="pictureDetailsHeader">
                        <button type="button" onClick={() => shared.renderPage(root, <AccountListApp/>)}>Return</button>
                        <button type="button" onClick={() => handleDelete(props.id, deleting, setDeleting)} disabled={deleting}>{deleting ? 'Deleting...' : 'Delete Picture'}</button>
                    </div>
                    <div className="pictureDetails">
                        <h1>{picture.name}</h1>
                        <img className="detailsImg" src={picture.image} alt={picture.name}/>
                        <div className="detailsLine">
                            <h2>Uploaded by {picture.username}</h2>
                            <div className="likeDiv">
                                <img className="likeButton" src="/assets/img/cannotLike.png" alt="Cannot like"/>
                                <p>{picture.likes.length}</p>
                            </div>
                        </div>
                        <h3>Uploaded on {new Date(picture.createdDate).toLocaleString("en-US", {year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true})}</h3>
                        <form id="pictureDetailForm" onSubmit={e => {handleAccountPictureEdit(e, props.id, description, tagsInput, isPublic, setPicture, setSaving);}}>
                            <label htmlFor="pictureTags">Tags (comma-separated)</label>
                            <input id="pictureTags" type="text" value={tagsInput} onChange={e => setTagsInput(e.target.value)}/>
                            <label htmlFor="pictureDescription">Description</label>
                            <textarea id="pictureDescription" value={description} onChange={e => setDescription(e.target.value)}/>
                            <div id="publicCheckbox">
                                <label htmlFor="picturePublic">Public?</label>
                                <input id="picturePublic" type="checkbox" checked={isPublic} onChange={e => setIsPublic(e.target.checked)}/>
                            </div>
                            <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Submit Edits'}</button>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="content">
            <div className="pictureDetailsContainer">
                <div className="pictureDetailsHeader">
                    <button type="button" onClick={() => shared.renderPage(root, <AccountListApp/>)}>Return</button>
                </div>
                <div className="pictureDetails">
                    <h2>Loading picture...</h2>
                </div>
            </div>
        </div>
    );
}

// Container for page when showing images & password change section
const AccountListApp = () => {
    // Give default search params for when page loads, also trigger reload when search params change (only upon submit)
    const [searchParams, setSearchParams] = useState('order=dateDescending');
    const [reload, setReload] = useState(0);

    const triggerReload = (params) => {
        setSearchParams(params);
        setReload(reload + 1);
    };

    return (
        <>
            <div className="sidebar">
                <AccountPictureSearch triggerReload={triggerReload}/>
                <MakePictureWindow onPictureCreated={triggerReload}/>
                <ChangePasswordWindow/>
                <DeleteAccountWindow/>
            </div>
            <div className="content">
                <shared.PictureList url={"/getMyPictures"} root={root} searchParams={searchParams} reload={reload} Details={AccountPictureDetails}/>
            </div>
        </>
    );
}

const init = () => {
    root = createRoot(document.getElementById('application'));
    shared.renderPage(root, <AccountListApp/>);
}

window.onload = init;