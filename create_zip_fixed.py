import os
import zipfile

def zip_directory(folder_path, output_path, exclude_items):
    print(f'Zipping {folder_path} to {output_path}')
    with zipfile.ZipFile(output_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(folder_path):
            dirs[:] = [d for d in dirs if d not in exclude_items]
            for file in files:
                if file in exclude_items or file == 'server.zip' or file == 'create_zip_fixed.py':
                    continue
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, folder_path)
                arcname = arcname.replace(os.path.sep, '/')
                print(f'Adding {arcname}')
                zipf.write(file_path, arcname)

if __name__ == '__main__':
    server_dir = os.getcwd()
    output_zip = os.path.join(server_dir, 'server.zip')
    excludes = ['node_modules', '.env', '.git', '__pycache__']
    zip_directory(server_dir, output_zip, excludes)
